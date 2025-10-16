import { REDIS_URL } from '$env/static/private';
import { createClient, type RedisClientType } from 'redis';

export interface CacheOptions {
  prefix?: string;
  ttlSeconds?: number;
  redisUrl?: string;
}

// Global Redis connection manager (singleton pattern)
class RedisConnectionManager {
  private static instance: RedisConnectionManager;
  private client: RedisClientType | null = null;
  private isAvailable: boolean = false;
  private connectionAttempted: boolean = false;
  private connectionInProgress: boolean = false;

  private constructor() {}

  static getInstance(): RedisConnectionManager {
    if (!RedisConnectionManager.instance) {
      RedisConnectionManager.instance = new RedisConnectionManager();
    }
    return RedisConnectionManager.instance;
  }

  async getClient(): Promise<RedisClientType | null> {
    // If already marked unavailable, return null immediately
    if (this.connectionAttempted && !this.isAvailable) {
      return null;
    }

    // If already connected, return client
    if (this.client?.isOpen) {
      return this.client;
    }

    // If connection in progress, wait for it
    if (this.connectionInProgress) {
      return null; // Don't block, just return null
    }

    // First connection attempt
    if (!this.connectionAttempted) {
      this.connectionAttempted = true;
      this.connectionInProgress = true;

      try {
        const redisUrl = REDIS_URL || 'redis://localhost:6379';
        this.client = createClient({ url: redisUrl });

        // Suppress ALL error events to prevent console spam
        this.client.on('error', () => {
          // Silently mark as unavailable
          this.isAvailable = false;
        });

        this.client.on('connect', () => {
          this.isAvailable = true;
        });

        // Try to connect with aggressive timeout
        await Promise.race([
          this.client.connect(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 50))
        ]);

        this.isAvailable = true;
        console.log('Redis connected successfully');
        return this.client;
      } catch (err) {
        // Connection failed - mark as unavailable and clean up
        this.isAvailable = false;
        if (this.client) {
          try {
            await this.client.disconnect();
          } catch {
            // Ignore disconnect errors
          }
          this.client = null;
        }
        console.warn('Redis unavailable - operating without cache');
        return null;
      } finally {
        this.connectionInProgress = false;
      }
    }

    return null;
  }

  isRedisAvailable(): boolean {
    return this.isAvailable && this.client?.isOpen === true;
  }
}

export class RedisCache {
  private prefix: string;
  private defaultTTL: number;
  private connectionManager: RedisConnectionManager;

  constructor(options: CacheOptions = {}) {
    const {
      prefix = 'cache:',
      ttlSeconds = 0,
    } = options;

    this.prefix = prefix;
    this.defaultTTL = ttlSeconds;
    this.connectionManager = RedisConnectionManager.getInstance();
  }

  private getKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  /**
   * Remove prefix from a key if it exists
   * @param key The key with possible prefix
   * @returns The key without prefix
   */
  private removePrefix(key: string): string {
    return key.startsWith(this.prefix) ? key.slice(this.prefix.length) : key;
  }

  /**
   * Get Redis client from singleton connection manager
   * Returns null immediately if Redis is unavailable
   */
  private async getClient(): Promise<RedisClientType | null> {
    return await this.connectionManager.getClient();
  }

  async disconnect(): Promise<void> {
    // Disconnect is handled by the singleton manager
    // Individual cache instances don't disconnect
  }

  /**
   * Set a value in cache
   * @param key The cache key
   * @param value The value to cache
   * @param ttl TTL in seconds (optional, uses default if not specified)
   */
  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    const client = await this.getClient();
    if (!client) return; // Silently fail if Redis unavailable

    try {
      const finalTTL = ttl ?? this.defaultTTL;
      const serializedValue = JSON.stringify(value);

      if (finalTTL > 0) {
        await client.setEx(this.getKey(key), finalTTL, serializedValue);
      } else {
        await client.set(this.getKey(key), serializedValue);
      }
    } catch {
      // Silently fail
    }
  }

  /**
   * Get a value from cache
   * @param key The cache key
   * @returns The cached value or null if not found
   */
  async get<T>(key: string): Promise<T | null> {
    const client = await this.getClient();
    if (!client) return null; // Return null if Redis unavailable

    try {
      const value = await client.get(this.getKey(key));
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  /**
   * Delete a value from cache
   * @param key The cache key
   */
  async delete(key: string): Promise<void> {
    const client = await this.getClient();
    if (!client) return;

    try {
      await client.del(this.getKey(key));
    } catch {
      // Silently fail
    }
  }

  /**
   * Check if a key exists in cache
   * @param key The cache key
   */
  async has(key: string): Promise<boolean> {
    const client = await this.getClient();
    if (!client) return false;

    try {
      return (await client.exists(this.getKey(key))) === 1;
    } catch {
      return false;
    }
  }

  /**
   * Get multiple values from cache
   * @param keys Array of cache keys
   * @returns Object with key-value pairs of found items
   */
  async mget<T>(keys: string[]): Promise<Record<string, T>> {
    const client = await this.getClient();
    if (!client) return {};

    try {
      const prefixedKeys = keys.map(key => this.getKey(key));
      const values = await client.mGet(prefixedKeys);

      const result: Record<string, T> = {};
      keys.forEach((key, index) => {
        const value = values[index];
        if (value) {
          try {
            result[key] = JSON.parse(value);
          } catch {
            // Skip invalid entries
          }
        }
      });

      return result;
    } catch {
      return {};
    }
  }

  /**
   * Set multiple values in cache
   * @param keyValuePairs Object with key-value pairs to cache
   * @param ttl TTL in seconds (optional, uses default if not specified)
   */
  async mset<T>(keyValuePairs: Record<string, T>, ttl?: number): Promise<void> {
    const client = await this.getClient();
    if (!client) return;

    try {
      const finalTTL = ttl ?? this.defaultTTL;
      const multi = client.multi();

      Object.entries(keyValuePairs).forEach(([key, value]) => {
        const serializedValue = JSON.stringify(value);
        const prefixedKey = this.getKey(key);

        if (finalTTL > 0) {
          multi.setEx(prefixedKey, finalTTL, serializedValue);
        } else {
          multi.set(prefixedKey, serializedValue);
        }
      });

      await multi.exec();
    } catch {
      // Silently fail
    }
  }

  /**
   * Delete multiple keys from cache
   * @param keys Array of cache keys to delete
   */
  async mdelete(keys: string[]): Promise<void> {
    if (keys.length === 0) return;
    const client = await this.getClient();
    if (!client) return;

    try {
      await client.del(keys.map(key => this.getKey(key)));
    } catch {
      // Silently fail
    }
  }

  /**
   * Clear all keys with the current prefix
   */
  async clear(): Promise<void> {
    const client = await this.getClient();
    if (!client) return;

    try {
      const keys = await client.keys(`${this.prefix}*`);
      if (keys.length > 0) {
        await client.del(keys);
        console.log(`Cleared ${keys.length} keys with prefix "${this.prefix}"`);
      }
    } catch {
      // Silently fail
    }
  }

  /**
   * Get time-to-live for a key in seconds
   * @param key The cache key
   * @returns TTL in seconds or -1 if key doesn't exist
   */
  async getTtl(key: string): Promise<number> {
    const client = await this.getClient();
    if (!client) return -1;

    try {
      return await client.ttl(this.getKey(key));
    } catch {
      return -1;
    }
  }

  /**
   * Set new TTL for existing key
   * @param key The cache key
   * @param ttl New TTL in seconds
   */
  async setTtl(key: string, ttl: number): Promise<boolean> {
    const client = await this.getClient();
    if (!client) return false;

    try {
      if (await this.has(key)) {
        await client.expire(this.getKey(key), ttl);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  /**
   * Clear cache entries by key, optionally using pattern matching
   * @param key The cache key or pattern to match
   * @param match If true, uses pattern matching to delete multiple keys
   * @returns Promise<number> Number of keys deleted
   */
  async clearCache(key: string, match: boolean = false): Promise<number> {
    const client = await this.getClient();
    if (!client) return 0;

    try {
      if (match) {
        const baseKey = this.removePrefix(key);
        const escapedKey = baseKey.replace(/\*/g, '\\*');
        const pattern = this.getKey(escapedKey) + '*';

        const keys = await client.keys(pattern);

        if (keys.length > 0) {
          await client.del(keys);
          return keys.length;
        }
        return 0;
      } else {
        const fullKey = this.getKey(key);
        await client.del(fullKey);
        return 1;
      }
    } catch {
      return 0;
    }
  }

  /**
   * Get all keys matching a pattern
   * @param pattern Pattern to match (will be prefixed)
   * @returns Array of keys without prefix
   */
  async getKeys(pattern: string = '*'): Promise<string[]> {
    const client = await this.getClient();
    if (!client) return [];

    try {
      const keys = await client.keys(this.getKey(pattern));
      return keys.map(key => this.removePrefix(key));
    } catch {
      return [];
    }
  }
}
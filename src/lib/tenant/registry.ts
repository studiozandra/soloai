import type { TenantConfig } from './types';

/**
 * Tenant Registry - Central location for all tenant configurations
 * Add new tenants here as needed
 */

// Get tenant from Vite define
declare const __TENANT__: string;

// Dynamic import all tenant configs from the configs directory
const tenantModules = import.meta.glob('./configs/*.ts', { eager: true });

// Build the tenant registry from all config files
export const tenantRegistry: Map<string, TenantConfig> = new Map();

// Array of all available tenant IDs
export const availableTenants: string[] = [];

// Initialize the registry
for (const path in tenantModules) {
  const module = tenantModules[path] as { config: TenantConfig };
  if (module.config && module.config.id) {
    tenantRegistry.set(module.config.id, module.config);
    availableTenants.push(module.config.id);
  }
}

// Get the current tenant configuration based on build-time tenant
function getCurrentTenantConfig(): TenantConfig {
  const tenant = __TENANT__ || 'lupinlearn';
  
  const config = tenantRegistry.get(tenant);
  if (!config) {
    console.error(`Tenant config not found for ${tenant}, falling back to lupinlearn`);
    return tenantRegistry.get('lupinlearn')!;
  }
  
  return config;
}

// Export the current tenant config directly (no async needed)
export const tenantConfig: TenantConfig = getCurrentTenantConfig();

// For compatibility with existing async code
export async function getTenantConfig(): Promise<TenantConfig> {
  return tenantConfig;
}

// Helper to check if a feature is enabled
export function hasFeature(feature: keyof TenantConfig['features']): boolean {
  return tenantConfig.features[feature];
}

// Export a promise for backward compatibility
export const tenantConfigPromise = Promise.resolve(tenantConfig);

/**
 * Get a tenant configuration by ID
 */
export function getTenantConfigById(tenantId: string): TenantConfig | undefined {
  return tenantRegistry.get(tenantId);
}

/**
 * Get the current tenant ID
 */
export function getCurrentTenantId(): string {
  return tenantConfig.id;
}

/**
 * Check if current tenant is a specific tenant
 */
export function isCurrentTenant(tenantId: string): boolean {
  return tenantConfig.id === tenantId;
}

/**
 * Check if a tenant exists
 */
export function tenantExists(tenantId: string): boolean {
  return tenantRegistry.has(tenantId);
}

/**
 * Get all tenant configurations
 */
export function getAllTenants(): TenantConfig[] {
  return Array.from(tenantRegistry.values());
}

/**
 * Get the default tenant ID (first registered tenant)
 */
export function getDefaultTenantId(): string {
  return availableTenants[0] || 'lupinlearn';
}

/**
 * Validate and get tenant ID with fallback
 */
export function validateTenantId(tenantId: string | undefined): string {
  if (!tenantId) {
    return getDefaultTenantId();
  }
  
  if (tenantExists(tenantId)) {
    return tenantId;
  }
  
  console.warn(`Tenant "${tenantId}" not found, falling back to default`);
  return getDefaultTenantId();
}

// Simple non-reactive store for tenant configuration
class TenantStore {
  private _config: TenantConfig;
  private _tenantId: string;
  
  constructor() {
    // Use the pre-loaded tenant config
    this._config = tenantConfig;
    this._tenantId = tenantConfig.id;
  }
  
  get config(): TenantConfig {
    return this._config;
  }
  
  get id(): string {
    return this._tenantId;
  }
  
  get name(): string {
    return this._config.displayName;
  }
  
  get theme() {
    return this._config.theme;
  }
  
  get features() {
    return this._config.features;
  }
  
  // Generic tenant check
  isTenant(tenantId: string): boolean {
    return this._tenantId === tenantId;
  }
  
  hasFeature(feature: keyof TenantConfig['features']): boolean {
    return this._config.features[feature] ?? false;
  }
  
  // Helper to get the correct component path
  getComponentPath(component: string): string {
    return `/src/lib/tenants/${this._tenantId}/${component}.svelte`;
  }
}

// Export a singleton instance
export const tenant = new TenantStore();
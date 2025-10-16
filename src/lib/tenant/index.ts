// Central tenant management exports
import { tenant as tenantStore } from './registry';

export const tenant = tenantStore;
export { 
  getTenantConfig,
  getTenantConfigById,
  tenantConfig,
  tenantConfigPromise,
  hasFeature,
  getCurrentTenantId,
  isCurrentTenant,
  tenantExists, 
  getAllTenants, 
  availableTenants,
  getDefaultTenantId,
  validateTenantId 
} from './registry';
export type { TenantConfig } from './types';

// Re-export tenant utilities
export { loadTenantComponent, type ComponentName } from './components';

/**
 * Utility to check if current tenant has a specific feature
 */
export function hasTenantFeature(feature: keyof import('./types').TenantConfig['features']): boolean {
  return tenantStore.hasFeature(feature);
}
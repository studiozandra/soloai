import type { LayoutServerLoad } from './$types';
import { getLocale } from '$lib/paraglide/runtime';
import { strapiContent, type HomepageAlert } from '$lib/services/strapi';
import { tenant } from '$lib/tenant';

export const load = (async ({ depends }) => {
    depends("paraglide:lang");
    
    const locale = getLocale() || 'en';
    const now = new Date().toISOString();
    
    try {
        // Use strapiContent helper function for fetching homepage alerts
        const alertsResponse = await strapiContent.fetchContent<HomepageAlert>('homepage-alerts', locale, {
          filters: {
            enabled: { $eq: true },
            $and: [
              {
                $or: [
                  { startDate: { $null: true } },
                  { startDate: { $lte: now } }
                ]
              },
              {
                $or: [
                  { endDate: { $null: true } },
                  { endDate: { $gte: now } }
                ]
              }
            ]
          },
          sort: ['priority:desc', 'createdAt:desc'],
          populate: ['ctaButton'],
          pagination: { pageSize: 1 }
        });
        
        const topAlert = alertsResponse.data.length > 0 ? alertsResponse.data[0] : null;
        
        return {
            topAlert
        };
    } catch (error) {
        console.error('Error loading top menu alert:', error);
        return {
            topAlert: null
        };
    }
}) satisfies LayoutServerLoad;
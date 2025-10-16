import type { PageServerLoad } from './$types';
import type { Actions } from './$types';
import { getLocale } from '$lib/paraglide/runtime';
import { nameparse } from '$lib/helpers/nameparse';
import { createVisitor } from '$lib/services/users';
import type { SimplifiedError } from '$lib/services/datamodel';
import { strapiContent, type HeroContent, type FeaturedSection, type FAQSection } from '$lib/services/strapi';

export const load = (async ({depends}) => {
    depends("paraglide:lang");

    const locale = getLocale() || 'en';

    // Load hero content immediately (above the fold)
    const heroResponse = await strapiContent.fetchContent<HeroContent>('hero-sections', locale, {
        populate: ['ctaButton'],
        pagination: { pageSize: 1 }
    });

    const heroContent = heroResponse.data.length > 0 ? heroResponse.data[0] : null;

    // Stream non-critical content (below the fold)
    // This allows the page to start rendering immediately with the hero content
    // while featured section and FAQ section load in the background
    return {
        heroContent, // Available immediately
        streamed: {
            // This promise will be awaited in the component that needs it
            featuredSection: strapiContent.fetchContent<FeaturedSection>('featured-sections', locale, {
                populate: ['featuredContent'],
                pagination: { pageSize: 1 }
            }).then(response => response.data.length > 0 ? response.data[0] : null),

            // Stream FAQ section content
            faqSection: strapiContent.fetchContent<FAQSection>('faq-sections', locale, {
                populate: ['faqs'],
                pagination: { pageSize: 1 }
            }).then(response => response.data.length > 0 ? response.data[0] : null)
        }
    };
}) satisfies PageServerLoad;

export const actions = {
  subscribe:  async ({request, cookies, locals, url}) => {
    const data = await request.formData();
		const email = data.get('email') as string;
    const firstName = data.get('firstName') as string;
    const lastName = data.get('lastName') as string;
    const password = data.get('password') as string;

    if (!firstName || !email || !lastName) {
      throw { success: false, error: {code: 422, message: 'Full name and email are required', data: {}}};
    } else {
      const parsedName = nameparse(`${firstName} ${lastName}`);
      const timezone = data.get('timezone') as string ?? '';
      
      // Get locale from locals set by paraglide middleware
      const locale = getLocale() || 'en';

      const mauticIdCookie = cookies.get('mtc_id');
      const mauticId = mauticIdCookie ? parseInt(mauticIdCookie) : null;

      let ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip");
      if (ip?.includes(":")) {
        ip = ip.split(":")[0];
      }
      const contactData = { 
        mauticId,
        email: email.toLowerCase().trim(),
        firstName: parsedName.firstName ?? '', 
        lastName: parsedName.lastName ?? '',
        password,
        ip: ip ?? '',
        locale,
        timezone,
        lastActive: new Date().toISOString(),
      }
      try {
        const action = createVisitor;
        const result = await action(contactData);
        if (result.code === 200 && result?.data?.mauticId && result?.data?.mauticId !== mauticId) {
          cookies.set('mtc_id', result.data.mauticId.toString(), { path: '/' });
          return { success: true, data: result.data };
        } else if (result.code === 200) {
          return { success: true, data: result.data };
        } else {
          return { success: false, error: result.error };
        }
      } catch (error) {
        return { success: false, error: error as SimplifiedError };
      }
    }
  },
} satisfies Actions;
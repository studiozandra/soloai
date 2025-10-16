import type { TenantConfig } from '../types';

export const config: TenantConfig = {
  id: 'bsos',
  name: 'bsos',
  displayName: 'Be Smart On Social',
  domain: '<Insert your production domain here>',
  logo: '/logo/besmartonsocial-logo-400x400.webp',
  logoAlt: 'Be Smart on Social',
  logoLarge: '/logo/besmartonsocial-logo-400x400.webp',
  favicon: '/favicon-bsos.png',
  contactEmail: '<Insert your contact email here>',
  theme: {
    primaryColor: '#10B981', // Emerald
    secondaryColor: '#8B5CF6', // Purple
    accentColor: '#F59E0B', // Amber
    primaryButtonClass: 'btn-primary',
    secondaryButtonClass: 'btn-secondary'
  },
  features: {
    socialMediaExtension: true,
    chatbot: false,
    grader: false,
    quiz: false,
    lesson: false
  },
  faq: {
    prefix: 'bsos_homepage_faq',
    totalItems: 12
  },
  seo: {
    title: 'Be Smart On Social - AI Browser Extension for Social Media',
    description: 'Enhance your social media presence with AI-powered content generation and smart replies.',
    keywords: ['social media', 'AI', 'browser extension', 'content creation', 'automation'],
    ogImage: '<Insert your OG image URL here>',
    twitterCard: 'summary_large_image'
  },
  hero: {
    image: '/homepage/bsos-homepage',
    imageMobile: '/homepage/bsos-homepage-mobile'
  },
  urls: {
    homepage: '<Insert your production domain here>',
    signup: '/app/account',
    signin: '/auth/signin',
    dashboard: '/app/tools'
  },
  analytics: {
    gtmId: "",
    logRocketId: ""
  }
  // Components are now managed in components.ts for proper SSR/tree-shaking
};

export default config;
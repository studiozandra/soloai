import type { TenantConfig } from '../types';

export const config: TenantConfig = {
  id: 'lupinlearn',
  name: 'lupinlearn',
  displayName: 'Lupin Learn',
  domain: '<Insert your production domain here>',
  logo: '/logo/lupinlearn-logo-400x400.webp',
  logoAlt: 'Lupin Learn',
  logoLarge: '/logo/lupinlearn-logo-400x400.webp',
  favicon: '/favicon-lupinlearn.png',
  contactEmail: '<Insert your contact email here>',
  theme: {
    primaryColor: '#3B82F6', // Blue
    secondaryColor: '#F59E0B', // Amber
    accentColor: '#10B981', // Emerald
    primaryButtonClass: 'btn-primary',
    secondaryButtonClass: 'btn-secondary'
  },
  features: {
    socialMediaExtension: false,
    chatbot: true,
    grader: true,
    quiz: true,
    lesson: true
  },
  faq: {
    prefix: 'homepage_faq',
    totalItems: 30
  },
  seo: {
    title: 'Lupin Learn - AI-Powered Educational Platform',
    description: 'Transform your teaching with AI-powered tools for creating lessons, quizzes, and personalized learning experiences.',
    keywords: ['education', 'AI', 'teaching', 'learning', 'quiz', 'lesson planning'],
    ogImage: '<Insert your OG image URL here>',
    twitterCard: 'summary_large_image'
  },
  hero: {
    image: '/homepage/dashboard-',
    imageMobile: '/homepage/dashboard--mobile'
  },
  urls: {
    homepage: '<Insert your production domain here>',
    signup: '/app/tools',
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
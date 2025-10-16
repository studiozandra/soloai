import type { Component } from 'svelte';

export interface TenantComponents {
  Hero?: Component<any>;
  Pricing?: Component<any>;
  AppSideMenu?: Component<any>;
  PrivacyPolicy?: Component<any>;
  TermsOfService?: Component<any>;
  Name?: Component<any>;
  Download?: Component<any>;
  PricingDetails?: Component<any>;
}

export interface TenantConfig {
  id: string; // Dynamic tenant ID - no longer hardcoded
  name: string;
  displayName: string;
  domain: string;
  logo: string;
  logoAlt: string;
  logoLarge: string;
  favicon: string;
  contactEmail: string;
  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    primaryButtonClass: string;
    secondaryButtonClass: string;
  };
  features: {
    socialMediaExtension: boolean;
    chatbot: boolean;
    grader: boolean;
    quiz: boolean;
    lesson: boolean;
  };
  faq: {
    prefix: string;
    totalItems: number;
  };
  seo: {
    title: string;
    description: string;
    keywords: string[];
    ogImage: string;
    twitterCard: string;
  };
  hero: {
    image: string;
    imageMobile: string;
  };
  urls: {
    homepage: string;
    signup: string;
    signin: string;
    dashboard: string;
  };
  analytics: {
    gtmId?: string;
    logRocketId?: string;
  };
  // Components are managed separately in components.ts for SSR/tree-shaking
}
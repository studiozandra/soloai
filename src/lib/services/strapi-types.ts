// Strapi type definitions (safe for client-side use)
// This file contains NO private credentials

export interface StrapiDocument {
  documentId: string;
  createdAt: string;
  updatedAt: string;
  locale?: string;
  publishedAt?: string;
  tenant?: string; // Dynamic tenant ID
  [key: string]: any;
}

export interface StrapiPagination {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface StrapiResponseMeta {
  pagination?: StrapiPagination;
}

export interface DocumentResponse<T extends StrapiDocument = StrapiDocument> {
  data: T;
  meta: StrapiResponseMeta;
}

export interface DocumentResponseCollection<T extends StrapiDocument = StrapiDocument> {
  data: T[];
  meta: StrapiResponseMeta;
}

export interface BaseQueryParams {
  populate?: string | string[] | Record<string, unknown>;
  fields?: string[];
  filters?: Record<string, unknown>;
  locale?: string;
  status?: 'draft' | 'published';
  sort?: string | string[];
  pagination?: {
    page?: number;
    pageSize?: number;
    withCount?: boolean;
    start?: number;
    limit?: number;
  };
}

// Content type definitions for different page sections
export interface PageContent extends StrapiDocument {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  seo?: {
    metaTitle: string;
    metaDescription: string;
    keywords?: string;
    metaImage?: any;
  };
  tenant: string; // Dynamic tenant ID
}

export interface HeroContent extends StrapiDocument {
  headline: string;
  subheadline: string;
  ctaButton?: {
    id: number;
    text: string;
    url: string;
    openInNewTab: boolean;
  };
  heroImageUrl?: string;
  imageAlt: string;
  tenant: string; // Dynamic tenant ID
}

export interface TestimonialContent extends StrapiDocument {
  name: string;
  role: string;
  company?: string;
  content: string;
  avatar?: any;
  rating?: number;
  tenant: string; // Dynamic tenant ID
}

export interface FAQContentComponent extends StrapiDocument {
  question: string;
  answer: string;
  category?: string;
  order: number;
}

export interface PricingPlan extends StrapiDocument {
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly' | 'one-time';
  features: string[];
  highlighted?: boolean;
  ctaText: string;
  order: number;
  tenant: string; // Dynamic tenant ID
}

export interface HomepageAlert extends StrapiDocument {
  title: string;
  content: string; // Markdown content
  type: 'info' | 'warning' | 'success' | 'error' | 'promotion';
  dismissible: boolean;
  enabled: boolean;
  priority: number;
  startDate?: string;
  endDate?: string;
  tenant: string; // Simple tenant field
  ctaButton?: ButtonLinkComponent; // Optional call-to-action button
}

// Featured Content component (repeatable within Featured Section)
export interface FeaturedContentComponent {
  id: number;
  order: number;
  title: string;
  description: string; // Markdown content with bullets
  badge?: string;
  imageUrl?: string;
  imageAlt?: string;
}

// Featured Section content type
export interface FeaturedSection extends StrapiDocument {
  headline: string;
  subHeadline: string;
  featuredContent: FeaturedContentComponent[];
  tenant?: string; // Dynamic tenant ID
}

// Button Link component (shared.button-link)
export interface ButtonLinkComponent {
  id: number;
  text: string; // Required
  url?: string; // Optional
  openInNewTab: boolean; // Required, default: false
}

// Tool component (shared.tool) - repeatable within Tool Section
export interface ToolComponent {
  id: number;
  headline: string;
  shortDescription: string; // Text type
  longDescription: string; // Rich text content
  order: number;
  name: string;
  displayName: string;
  url: string;
  iconUrl: string;
}

// Tool Section content type (api::tool-section.tool-section)
export interface ToolSection extends StrapiDocument {
  tenant: string; // Not localized
  headline: string; // Localized
  description: string; // Rich text, localized
  ctaButton?: ButtonLinkComponent; // Optional, single component, localized
  tools: ToolComponent[]; // Repeatable component array, localized
}

// FAQ Section content type (api::faq-section.faq-section)
export interface FAQSection extends StrapiDocument {
  tenant: string; // Not localized
  headline: string; // Localized
  subHeadline: string; // Rich text, localized
  faqs: FAQContentComponent[]; // Optional, repeatable component array, localized
}
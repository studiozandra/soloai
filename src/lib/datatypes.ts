import type { Locale } from "./paraglide/runtime";

export type seoTags = {
  title: string;
  metaDescription: string;
  image: string;
  slug: string;
  type?: string;
  geo?: {
    position: string;
    placename: string;
    region: string;
  };
  canonical?: string;
  robots?: string;
}

export interface Stock {
  symbol: string;
  weight: number;
  adjustedWeight?: number;
  rank?: string;
  company?: string;
  price?: string;
  change?: string;
  percentChange?: string;
}


export interface TimerContext {
  getTimer: () => NodeJS.Timeout | null;
  setTimer: (newTimer: NodeJS.Timeout | null) => void;
}

export type Language = {
  languageCode: Locale;
  englishName: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
};
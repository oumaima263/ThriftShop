/**
 * Supported language codes
 */
export type LanguageCode = 
  | 'en' | 'fr' | 'de' | 'es' | 'it' | 'pt' 
  | 'nl' | 'pl' | 'cs' | 'ro' | 'hu' | 'el' 
  | 'sv' | 'da' | 'fi' | 'no';

/**
 * Language metadata
 */
export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  rtl?: boolean;
}

/**
 * Translation structure (matches locale JSON files)
 */
export interface Translations {
  common: {
    appName: string;
    tagline: string;
    loading: string;
    error: string;
    success?: string;
    cancel?: string;
    confirm?: string;
    save?: string;
    copy?: string;
    copied?: string;
    seeAll?: string;
    codes?: string;
    successRate?: string;
    free?: string;
    [key: string]: string | undefined;
  };
  nav?: {
    home: string;
    stores: string;
    categories: string;
    extension: string;
    [key: string]: string;
  };
  hero?: {
    badge: string;
    title1: string;
    title2: string;
    description: string;
    [key: string]: string;
  };
  coupons: {
    code: string;
    discount: string;
    expires: string;
    expired: string;
    verified: string;
    exclusive: string;
    apply: string;
    percentage_off: string;
    amount_off: string;
    free_shipping: string;
    [key: string]: string;
  };
  feedback: {
    title?: string;
    did_it_work?: string;
    yes: string;
    no: string;
    thanks: string;
    [key: string]: string | undefined;
  };
  [key: string]: Record<string, unknown> | undefined;
}

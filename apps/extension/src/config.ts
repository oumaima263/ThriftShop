/**
 * ThriftShop Extension Configuration
 * Domain: thriftshop.me (Hostinger)
 */

// API endpoint
export const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://api.thriftshop.me'
  : 'http://localhost:3001/api';

// Website URL
export const WEBSITE_URL = process.env.NODE_ENV === 'production'
  ? 'https://thriftshop.me'
  : 'http://localhost:3000';

// Cache duration (1 minute - codes are validated every minute)
export const CACHE_DURATION_MS = 60 * 1000;

// Maximum codes to try when auto-applying
export const MAX_AUTO_APPLY_ATTEMPTS = 5;

// Supported locales
export const SUPPORTED_LOCALES = [
  'en', 'fr', 'de', 'es', 'it', 'pt', 'nl', 'pl',
  'bg', 'cs', 'da', 'el', 'et', 'fi', 'hr', 'hu',
  'ga', 'lt', 'lv', 'mt', 'ro', 'sk', 'sl', 'sv'
] as const;

export type SupportedLocale = typeof SUPPORTED_LOCALES[number];

// Extension version
export const VERSION = '1.0.0';

// Affiliate Networks
export const AFFILIATE_CONFIG = {
  awin: {
    publisherId: '2687410',
    format: 'https://www.awin1.com/cread.php?awinmid={merchantId}&awinaffid={publisherId}&ued={url}',
  },
  cj: {
    publisherId: '', // TODO: Add CJ publisher ID when available
    format: 'https://www.anrdoezrs.net/links/{publisherId}/type/dlg/?u={url}',
  },
  amazon: {
    tag: '1475147513584-21', // Amazon Associates Publisher ID
    format: '{url}?tag={tag}',
  },
};


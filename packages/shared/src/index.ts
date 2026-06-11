/**
 * DealDrop Shared Types & Utilities
 * Used across web, extension, mobile, and API
 */

// Shared utilities
export { parsePaginationParams, buildPaginationResponse } from './utils/pagination';
export type { PaginationParams, PaginationResponse } from './utils/pagination';
export { normalizeDomain, extractMerchantName } from './utils/domain';
export { computeSuccessRate } from './utils/successRate';
export type { FeedbackRecord, SuccessRateResult } from './utils/successRate';
export { getRelativeTime } from './utils/time';
export { AMAZON_TAGS, getAmazonTag, AFFILIATE_DISCLOSURE } from './utils/affiliate';
export {
  CHECKOUT_BUTTON_SELECTORS,
  CHECKOUT_TEXT_KEYWORDS,
  findCheckoutButtons,
  interceptButton,
  watchForNewButtons,
} from './utils/checkoutDetection';

// ============================================
// PROMO CODE TYPES
// ============================================

export interface PromoCode {
  id: string;
  code: string;
  merchantId: string;
  merchant?: Merchant;
  
  // Discount info
  discountType: DiscountType;
  discountValue: number;
  currency?: string;
  minPurchase?: number;
  maxDiscount?: number;
  
  // Validity
  validFrom?: Date | string;
  validUntil?: Date | string;
  isActive: boolean;
  
  // Source
  source: CodeSource;
  sourceUrl?: string;
  sourceInfluencer?: string;
  sourceContext?: string;
  
  // Verification
  lastVerified?: Date | string;
  verificationStatus: VerificationStatus;
  successCount: number;
  failCount: number;
  successRate: number;
  
  // Metadata
  description?: string;
  terms?: string;
  isExclusive: boolean;
  isStackable: boolean;
  
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type DiscountType = 
  | 'PERCENTAGE'
  | 'FIXED_AMOUNT'
  | 'FREE_SHIPPING'
  | 'BUY_X_GET_Y'
  | 'OTHER';

export type CodeSource = 
  | 'WEBSITE_SCRAPE'
  | 'YOUTUBE'
  | 'TIKTOK'
  | 'INSTAGRAM'
  | 'PARTNERSHIP'
  | 'USER_SUBMITTED'
  | 'NEWSLETTER'
  | 'HIDDEN'
  | 'AFFILIATE_NETWORK'
  | 'OTHER';

export type VerificationStatus = 
  | 'PENDING'
  | 'VERIFIED'
  | 'EXPIRED'
  | 'INVALID';

// ============================================
// MERCHANT TYPES
// ============================================

export interface Merchant {
  id: string;
  name: string;
  slug: string;
  domain: string;
  logo?: string;
  description?: string;
  category?: Category;
  categoryId: string;
  countries: string[];
  isActive: boolean;
  
  // Affiliate info
  affiliateNetworkId?: string;
  affiliateProgramId?: string;
  commissionRate?: number;
  cookieDuration?: number;
  
  promoCodes?: PromoCode[];
  
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  parentId?: string;
  parent?: Category;
  children?: Category[];
  translations?: CategoryTranslation[];
}

export interface CategoryTranslation {
  id: string;
  categoryId: string;
  locale: string;
  name: string;
}

// ============================================
// USER TYPES
// ============================================

export interface User {
  id: string;
  email?: string;
  anonymousId?: string;
  name?: string;
  avatar?: string;
  locale: string;
  country?: string;
  
  preferredCategories: string[];
  favoriteStores: string[];
  
  tier: UserTier;
  points: number;
  totalSavings: number;
  
  revenueShare: number;
  pendingCashback: number;
  paidCashback: number;
  
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type UserTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

// ============================================
// AFFILIATE TYPES
// ============================================

export interface AffiliateNetwork {
  id: string;
  name: string;
  apiEndpoint?: string;
  isActive: boolean;
  registrationUrl?: string;
  autoRegister: boolean;
}

export interface AffiliateLink {
  id: string;
  merchantId: string;
  networkId: string;
  originalUrl: string;
  affiliateUrl: string;
  shortCode: string;
  clicks: number;
  conversions: number;
  revenue: number;
}

export interface Commission {
  id: string;
  networkId: string;
  transactionId: string;
  orderId?: string;
  amount: number;
  currency: string;
  status: CommissionStatus;
  userId?: string;
  userShare: number;
  platformShare: number;
  createdAt: Date | string;
  paidAt?: Date | string;
}

export type CommissionStatus = 'PENDING' | 'APPROVED' | 'PAID' | 'REJECTED';

// ============================================
// API TYPES
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CodeSearchParams {
  merchantId?: string;
  domain?: string;
  category?: string;
  source?: CodeSource;
  isActive?: boolean;
  minDiscount?: number;
  page?: number;
  limit?: number;
}

// ============================================
// ANALYTICS TYPES
// ============================================

export interface CodeUsageEvent {
  codeId: string;
  userId?: string;
  platform: Platform;
  deviceType?: string;
  country?: string;
  success: boolean;
  savings?: number;
  orderValue?: number;
  timestamp: Date | string;
}

export type Platform = 'WEB_EXTENSION' | 'MOBILE_APP' | 'WEBSITE';

export interface MerchantAnalytics {
  merchantId: string;
  date: Date | string;
  totalCodeViews: number;
  totalCodeUsages: number;
  successfulUsages: number;
  estimatedSavings: number;
  countryBreakdown?: Record<string, number>;
  deviceBreakdown?: Record<string, number>;
}

// ============================================
// LOCALE & TRANSLATION
// ============================================

export const EU_LOCALES = [
  'en', 'fr', 'de', 'es', 'it', 'pt', 'nl', 'pl',
  'bg', 'cs', 'da', 'el', 'et', 'fi', 'hr', 'hu',
  'ga', 'lt', 'lv', 'mt', 'ro', 'sk', 'sl', 'sv'
] as const;

export type EULocale = typeof EU_LOCALES[number];

export const EU_COUNTRIES = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE',
  'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV',
  'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE'
] as const;

export type EUCountry = typeof EU_COUNTRIES[number];

export const LOCALE_NAMES: Record<EULocale, string> = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  it: 'Italiano',
  pt: 'Português',
  nl: 'Nederlands',
  pl: 'Polski',
  bg: 'Български',
  cs: 'Čeština',
  da: 'Dansk',
  el: 'Ελληνικά',
  et: 'Eesti',
  fi: 'Suomi',
  hr: 'Hrvatski',
  hu: 'Magyar',
  ga: 'Gaeilge',
  lt: 'Lietuvių',
  lv: 'Latviešu',
  mt: 'Malti',
  ro: 'Română',
  sk: 'Slovenčina',
  sl: 'Slovenščina',
  sv: 'Svenska',
};

// ============================================
// UTILITIES
// ============================================

/**
 * Format discount for display
 */
export function formatDiscount(code: PromoCode): string {
  switch (code.discountType) {
    case 'PERCENTAGE':
      return `${code.discountValue}% off`;
    case 'FIXED_AMOUNT':
      return `${code.currency || '€'}${code.discountValue} off`;
    case 'FREE_SHIPPING':
      return 'Free shipping';
    case 'BUY_X_GET_Y':
      return 'Buy X Get Y';
    default:
      return code.description || 'Special offer';
  }
}

/**
 * Check if a code is still valid
 */
export function isCodeValid(code: PromoCode): boolean {
  if (!code.isActive) return false;
  if (code.verificationStatus === 'INVALID' || code.verificationStatus === 'EXPIRED') return false;
  
  const now = new Date();
  
  if (code.validFrom && new Date(code.validFrom) > now) return false;
  if (code.validUntil && new Date(code.validUntil) < now) return false;
  
  return true;
}

/**
 * Calculate code quality score (for sorting)
 */
export function calculateCodeScore(code: PromoCode): number {
  let score = 0;
  
  // Success rate (0-40 points)
  score += code.successRate * 40;
  
  // Discount value (0-30 points)
  if (code.discountType === 'PERCENTAGE') {
    score += Math.min(code.discountValue, 50) * 0.6; // Max 30 for 50%+
  } else if (code.discountType === 'FIXED_AMOUNT') {
    score += Math.min(code.discountValue, 50) * 0.6; // Max 30 for €50+
  } else if (code.discountType === 'FREE_SHIPPING') {
    score += 15;
  }
  
  // Verification status (0-20 points)
  if (code.verificationStatus === 'VERIFIED') {
    score += 20;
  } else if (code.verificationStatus === 'PENDING') {
    score += 10;
  }
  
  // Freshness (0-10 points)
  const daysSinceUpdate = Math.floor(
    (Date.now() - new Date(code.updatedAt).getTime()) / (1000 * 60 * 60 * 24)
  );
  score += Math.max(0, 10 - daysSinceUpdate);
  
  return score;
}

/**
 * Sort codes by quality
 */
export function sortCodesByQuality(codes: PromoCode[]): PromoCode[] {
  return [...codes].sort((a, b) => calculateCodeScore(b) - calculateCodeScore(a));
}


























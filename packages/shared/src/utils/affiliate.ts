/**
 * Shared Affiliate Utilities
 *
 * Centralizes:
 * - Amazon Associates tags (duplicated between API and mobile)
 * - getAmazonTag() lookup
 * - Affiliate disclosure text constants
 */

/**
 * Amazon Associates tags by locale/domain.
 * Shared between packages/api and apps/mobile.
 */
export const AMAZON_TAGS: Record<string, string> = {
  'amazon.fr': '1475147513505-21',
  'amazon.es': '1475147513585-21',
  'amazon.it': '147514751350b-21',
  'amazon.de': '147514751350d-21',
  'amazon.co.uk': '147514751350f-21',
};

/**
 * Get the Amazon Associates tag for a given URL or domain string.
 * Handles full URLs, naked domains, and www-prefixed variants.
 */
export function getAmazonTag(urlOrDomain: string): string | null {
  let hostname: string;
  try {
    // Try parsing as full URL first
    const parsed = new URL(urlOrDomain.includes('://') ? urlOrDomain : `https://${urlOrDomain}`);
    hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    hostname = urlOrDomain.toLowerCase().replace(/^www\./, '');
  }

  // Exact match
  if (AMAZON_TAGS[hostname]) {
    return AMAZON_TAGS[hostname];
  }

  // Try subdomain extraction (e.g., "smile.amazon.fr" → "amazon.fr")
  const parts = hostname.split('.');
  for (let i = 1; i < parts.length; i++) {
    const candidate = parts.slice(i).join('.');
    if (AMAZON_TAGS[candidate]) {
      return AMAZON_TAGS[candidate];
    }
  }

  // Fallback: if it's an Amazon domain without a specific match, use UK tag
  if (hostname.includes('amazon.')) {
    return AMAZON_TAGS['amazon.co.uk'];
  }

  return null;
}

// ============================================
// DISCLOSURE TEXT CONSTANTS
// ============================================

export const AFFILIATE_DISCLOSURE = {
  /** Shown when the merchant has an affiliate program. */
  hasAffiliate:
    'This is an affiliate link. If you make a purchase, ThriftShop may earn a small commission at no extra cost to you. This does not affect which codes we show or how we rank them.',
  /** Shown when the merchant does NOT have an affiliate program. */
  noAffiliate:
    'This is NOT an affiliate link. We share this code purely because it benefits you.',
  /** Short version for compact UI (extension popup, mobile card). */
  hasAffiliateShort:
    'ThriftShop may earn a commission at no extra cost to you.',
  /** French version used in contextual messages. */
  hasAffiliateFr:
    'Ce lien est un lien affilié. ThriftShop peut recevoir une commission sans frais pour vous.',
  /** Ranking note (transparency pages). */
  rankingNote:
    'Codes are ranked by quality and user benefit, not by affiliate status.',
} as const;

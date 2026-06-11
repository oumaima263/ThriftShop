/**
 * Shared Domain Utilities
 *
 * Centralizes domain normalization and merchant-name extraction logic
 * duplicated across tracking, affiliate services, and route handlers.
 */

/**
 * Normalize a domain string by stripping protocol, www prefix, path, and lowercasing.
 *
 * Examples:
 *   "https://www.Zalando.fr/checkout" → "zalando.fr"
 *   "www.Amazon.co.uk"               → "amazon.co.uk"
 */
export function normalizeDomain(input: string): string {
  return input
    .replace(/^(https?:\/\/)?(www\.)?/, '')
    .split('/')[0]
    .toLowerCase();
}

/**
 * Extract a human-readable merchant name from a domain.
 *
 * "zalando.fr" → "Zalando"
 * "www.prettylittlething.com" → "Prettylittlething"
 */
export function extractMerchantName(domain: string): string {
  const normalized = normalizeDomain(domain);
  const parts = normalized.split('.');
  const name = parts[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * Geo Detection Utility
 * 
 * Detects applicable countries from URLs and text descriptions.
 * Used by scraper to auto-populate applicableCountries/applicableDomains.
 */

// Domain TLD to country code mapping
export const DOMAIN_COUNTRY_MAP: Record<string, string[]> = {
  '.ch': ['CH'],
  '.de': ['DE'],
  '.fr': ['FR'],
  '.es': ['ES'],
  '.it': ['IT'],
  '.nl': ['NL'],
  '.be': ['BE', 'FR'], // Belgium: Dutch + French speakers
  '.at': ['AT', 'DE'], // Austria: German speakers
  '.pt': ['PT'],
  '.pl': ['PL'],
  '.co.uk': ['GB'],
  '.uk': ['GB'],
  '.ie': ['IE'],
  '.se': ['SE'],
  '.no': ['NO'],
  '.dk': ['DK'],
  '.fi': ['FI'],
};

// Country name patterns in multiple languages
const COUNTRY_PATTERNS: Record<string, RegExp> = {
  CH: /\b(suisse|switzerland|schweiz|svizzera|ch\b)/i,
  DE: /\b(allemagne|germany|deutschland|de\b)/i,
  FR: /\b(france|frankreich|francia|fr\b)/i,
  ES: /\b(espagne|spain|spanien|españa|es\b)/i,
  IT: /\b(italie|italy|italien|italia|it\b)/i,
  NL: /\b(pays-bas|netherlands|niederlande|paesi bassi|nl\b)/i,
  BE: /\b(belgique|belgium|belgien|belgio|be\b)/i,
  AT: /\b(autriche|austria|österreich|at\b)/i,
  PT: /\b(portugal|pt\b)/i,
  GB: /\b(royaume-uni|united kingdom|großbritannien|regno unito|uk|gb\b)/i,
  IE: /\b(irlande|ireland|irland|ie\b)/i,
  SE: /\b(suède|sweden|schweden|svezia|se\b)/i,
  NO: /\b(norvège|norway|norwegen|norvegia|no\b)/i,
  DK: /\b(danemark|denmark|dänemark|danimarca|dk\b)/i,
  FI: /\b(finlande|finland|finnland|finlandia|fi\b)/i,
  PL: /\b(pologne|poland|polen|polonia|pl\b)/i,
};

// Restriction keywords
const RESTRICTION_PATTERNS = [
  /\b(only|uniquement|seulement|nur|solo)\s+(in\s+|en\s+|in\s+)?/i,
  /\b(valable|valid|gültig|valido)\s+(en\s+|in\s+)?/i,
  /\b(disponible|available|verfügbar|disponibile)\s+(en\s+|in\s+)?/i,
  /\b(réservé|reserved|reserviert|riservato)\s+(aux?\s+|to\s+|für\s+)?/i,
];

/**
 * Extract country codes from a URL based on TLD
 */
export function detectCountriesFromUrl(url: string): string[] {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    
    // Check each TLD pattern
    for (const [tld, countries] of Object.entries(DOMAIN_COUNTRY_MAP)) {
      if (hostname.endsWith(tld)) {
        return countries;
      }
    }
    
    // Generic TLDs (.com, .net, etc.) = all countries
    return [];
  } catch {
    return [];
  }
}

/**
 * Extract the merchant domain from a URL for applicableDomains
 */
export function extractDomainFromUrl(url: string): string | null {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
}

/**
 * Extract country codes from text description
 */
export function detectCountriesFromText(text: string): string[] {
  if (!text) return [];
  
  const foundCountries: string[] = [];
  
  // Check if there's a restriction keyword
  const hasRestriction = RESTRICTION_PATTERNS.some(pattern => pattern.test(text));
  
  // Find mentioned countries
  for (const [country, pattern] of Object.entries(COUNTRY_PATTERNS)) {
    if (pattern.test(text)) {
      foundCountries.push(country);
    }
  }
  
  // Only return countries if there's a restriction keyword
  // Otherwise, the code might just mention a country without restricting to it
  if (hasRestriction && foundCountries.length > 0) {
    return foundCountries;
  }
  
  return [];
}

/**
 * Get country code from browser language (e.g., "fr-FR" -> "FR")
 */
export function getCountryFromLocale(locale: string): string | null {
  if (!locale) return null;
  
  // Handle formats like "fr-FR", "de-DE", "en-GB"
  const parts = locale.split('-');
  if (parts.length >= 2) {
    return parts[1].toUpperCase();
  }
  
  // Handle single language codes
  const langToCountry: Record<string, string> = {
    fr: 'FR',
    de: 'DE',
    es: 'ES',
    it: 'IT',
    nl: 'NL',
    pt: 'PT',
    pl: 'PL',
    en: 'GB', // Default English to UK for Europe focus
  };
  
  return langToCountry[parts[0].toLowerCase()] || null;
}

/**
 * Check if a code is applicable for a given country
 */
export function isCodeApplicableForCountry(
  code: { applicableCountries: string[]; excludedCountries: string[] },
  userCountry: string
): boolean {
  // If no restrictions, code applies everywhere
  if (!code.applicableCountries?.length && !code.excludedCountries?.length) {
    return true;
  }
  
  // Check if country is excluded
  if (code.excludedCountries?.includes(userCountry)) {
    return false;
  }
  
  // Check if country is in applicable list (or list is empty = all)
  if (code.applicableCountries?.length === 0) {
    return true;
  }
  
  return code.applicableCountries?.includes(userCountry) || false;
}

/**
 * Check if a code is applicable for a given domain
 */
export function isCodeApplicableForDomain(
  code: { applicableDomains: string[] },
  userDomain: string
): boolean {
  // If no domain restrictions, applies to all
  if (!code.applicableDomains?.length) {
    return true;
  }
  
  // Normalize domain
  const normalizedDomain = userDomain.toLowerCase().replace(/^www\./, '');
  
  return code.applicableDomains.some(domain => 
    normalizedDomain === domain.toLowerCase().replace(/^www\./, '')
  );
}

/**
 * Code Extraction Utilities
 * 
 * Extracts and normalizes promo codes from text
 */

/**
 * Extract promo codes from text using provided patterns
 */
export function extractCodes(text: string, patterns: RegExp[]): string[] {
  const codes = new Set<string>();

  for (const pattern of patterns) {
    // Reset regex state
    pattern.lastIndex = 0;
    
    let match;
    while ((match = pattern.exec(text)) !== null) {
      // Get the captured group (the actual code)
      const code = match[1] || match[0];
      
      if (isValidCode(code)) {
        codes.add(normalizeCode(code));
      }
    }
  }

  return Array.from(codes);
}

/**
 * Check if a string looks like a valid promo code
 */
export function isValidCode(code: string): boolean {
  if (!code) return false;
  
  const normalized = code.trim().toUpperCase();
  
  // Length check
  if (normalized.length < 3 || normalized.length > 20) return false;
  
  // Must be alphanumeric (may include hyphens/underscores)
  if (!/^[A-Z0-9_-]+$/i.test(normalized)) return false;
  
  // Exclude common false positives
  const blacklist = [
    'CODE', 'PROMO', 'COUPON', 'DISCOUNT', 'OFF', 'SAVE',
    'FREE', 'SHIPPING', 'DEAL', 'SALE', 'GET', 'USE',
    'HTTP', 'HTTPS', 'WWW', 'COM', 'ORG', 'NET',
    'THE', 'AND', 'FOR', 'WITH', 'YOUR', 'OUR',
    'TODAY', 'NOW', 'CLICK', 'HERE', 'MORE', 'NEW',
    'BEST', 'TOP', 'BIG', 'HOT', 'ALL', 'ANY',
  ];
  
  if (blacklist.includes(normalized)) return false;
  
  // Exclude if it's just numbers
  if (/^\d+$/.test(normalized)) return false;
  
  // Exclude if too generic (single repeated character)
  if (/^(.)\1+$/.test(normalized)) return false;
  
  return true;
}

/**
 * Normalize a promo code (uppercase, trim whitespace)
 */
export function normalizeCode(code: string): string {
  return code
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '') // Remove internal spaces
    .replace(/['"]/g, ''); // Remove quotes
}

/**
 * Extract discount value from text near a code
 */
export function extractDiscountNearCode(text: string, code: string): { type: string; value: number } | null {
  const codeIndex = text.toUpperCase().indexOf(code.toUpperCase());
  if (codeIndex === -1) return null;

  // Search in a window around the code
  const windowStart = Math.max(0, codeIndex - 150);
  const windowEnd = Math.min(text.length, codeIndex + code.length + 150);
  const searchText = text.substring(windowStart, windowEnd);

  const patterns = [
    { regex: /(\d+)%\s*off/i, type: 'PERCENTAGE' },
    { regex: /save\s*(\d+)%/i, type: 'PERCENTAGE' },
    { regex: /(\d+)\s*percent/i, type: 'PERCENTAGE' },
    { regex: /\$(\d+)\s*off/i, type: 'FIXED_AMOUNT' },
    { regex: /€(\d+)\s*off/i, type: 'FIXED_AMOUNT' },
    { regex: /£(\d+)\s*off/i, type: 'FIXED_AMOUNT' },
    { regex: /free\s*shipping/i, type: 'FREE_SHIPPING', value: 0 },
  ];

  for (const { regex, type, value } of patterns) {
    const match = searchText.match(regex);
    if (match) {
      return {
        type,
        value: value !== undefined ? value : parseInt(match[1]),
      };
    }
  }

  return null;
}

/**
 * Extract merchant/brand name from text
 */
export function extractMerchant(text: string): string | null {
  const patterns = [
    /(?:at|from|on)\s+([A-Z][a-zA-Z0-9]+(?:\.com)?)/i,
    /([A-Z][a-zA-Z0-9]+)\s+(?:promo|discount|coupon)/i,
    /(?:shop|store|brand)[\s:]+([A-Z][a-zA-Z0-9]+)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1].length >= 2) {
      return match[1].replace(/\.com$/i, '');
    }
  }

  return null;
}




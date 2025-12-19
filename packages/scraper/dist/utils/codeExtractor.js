"use strict";
/**
 * Universal Promo Code Extractor
 *
 * Extracts promo codes from any text (video descriptions, comments, posts, etc.)
 * Supports multiple languages and formats
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractCodes = extractCodes;
exports.extractCodesFromMultiple = extractCodesFromMultiple;
exports.normalizeCode = normalizeCode;
// Multi-language keywords for promo codes
const PROMO_KEYWORDS = {
    en: ['code', 'promo', 'coupon', 'voucher', 'discount', 'offer', 'deal', 'save', 'off'],
    fr: ['code', 'promo', 'reduction', 'rabais', 'remise', 'offre', 'bon', 'coupon', 'solde'],
    de: ['code', 'gutschein', 'rabatt', 'coupon', 'angebot', 'sparen', 'nachlass'],
    es: ['codigo', 'promo', 'descuento', 'cupon', 'oferta', 'ahorro', 'rebaja'],
    it: ['codice', 'promo', 'sconto', 'coupon', 'offerta', 'risparmio'],
    nl: ['code', 'korting', 'kortingscode', 'voucher', 'aanbieding', 'actie'],
    pt: ['codigo', 'promo', 'desconto', 'cupom', 'oferta', 'promocao'],
    pl: ['kod', 'promo', 'rabat', 'kupon', 'znizka', 'oferta'],
};
// Known brand names for merchant identification
const KNOWN_MERCHANTS = [
    // Fashion
    'zalando', 'asos', 'hm', 'zara', 'nike', 'adidas', 'puma', 'reebok', 'vans', 'converse',
    'shein', 'prettylittlething', 'plt', 'boohoo', 'missguided', 'fashionnova', 'romwe', 'zaful',
    'gymshark', 'lululemon', 'forever21', 'mango', 'uniqlo', 'gap', 'old navy', 'primark',
    'newlook', 'topshop', 'riverisland', 'next', 'debenhams', 'house of fraser', 'selfridges',
    'galeries lafayette', 'printemps', 'le bon marche', 'karstadt', 'breuninger',
    // Beauty
    'sephora', 'ulta', 'glossier', 'fenty', 'mac', 'nars', 'urban decay', 'too faced',
    'charlotte tilbury', 'kiko', 'marionnaud', 'douglas', 'nocibe', 'look fantastic',
    'cult beauty', 'beautybay', 'feelunique', 'space nk', 'boots',
    // Tech
    'amazon', 'ebay', 'aliexpress', 'wish', 'banggood', 'gearbest', 'apple', 'samsung',
    'mediamarkt', 'saturn', 'fnac', 'darty', 'boulanger', 'cdiscount', 'rue du commerce',
    'ldlc', 'materiel', 'grosbill', 'cybertek', 'topachat',
    // Food & Delivery
    'uber', 'ubereats', 'deliveroo', 'justeat', 'glovo', 'doordash', 'grubhub', 'postmates',
    'hellofresh', 'gousto', 'quitoque', 'marley spoon', 'simply cook', 'mindful chef',
    // Travel
    'booking', 'airbnb', 'expedia', 'hotels', 'trivago', 'kayak', 'skyscanner',
    'lastminute', 'opodo', 'edreams', 'bravofly', 'govoyages', 'liligo',
    'sncf', 'trainline', 'ouigo', 'flixbus', 'blablacar', 'eurostar', 'thalys',
    'ryanair', 'easyjet', 'vueling', 'transavia', 'volotea',
    // Services
    'nordvpn', 'surfshark', 'expressvpn', 'protonvpn', 'cyberghost', 'privatevpn',
    'skillshare', 'squarespace', 'wix', 'shopify', 'wordpress', 'canva', 'adobe',
    'spotify', 'netflix', 'disney', 'hulu', 'hbo', 'prime', 'deezer', 'apple music',
    'audible', 'kindle', 'scribd', 'blinkist', 'headspace', 'calm', 'betterhelp',
    'brilliant', 'masterclass', 'coursera', 'udemy', 'domestika', 'linkedin learning',
    // Fitness & Health
    'myprotein', 'bulk', 'prozis', 'foodspring', 'nu3', 'proteinworks', 'theproteinworks',
    'fitbit', 'garmin', 'polar', 'wahoo', 'peloton', 'mirror', 'tonal',
    // Home & Living
    'ikea', 'wayfair', 'made', 'westwing', 'home24', 'maisons du monde', 'alinea',
    'conforama', 'but', 'castorama', 'leroy merlin', 'brico depot', 'mr bricolage',
    // Influencer brands (often have codes)
    'raycon', 'ridge', 'manscaped', 'dollar shave', 'harrys', 'native', 'function of beauty',
    'athletic greens', 'magic spoon', 'huel', 'soylent', 'onnit', 'four sigmatic',
];
// Patterns for extracting codes
const CODE_PATTERNS = [
    // "code: XXXXX" or "code XXXXX"
    /(?:code|codigo|codice|gutschein|coupon|voucher)\s*[:\-=]?\s*["']?([A-Z0-9]{3,25})["']?/gi,
    // "use code XXXXX" / "utilisez le code XXXXX"
    /(?:use|utilisez?|avec|mit|usa|con|met)\s+(?:le\s+|the\s+|my\s+|mon\s+|mi\s+)?(?:code|promo|coupon)\s+["']?([A-Z0-9]{3,25})["']?/gi,
    // "XXXXX for X% off"
    /["']?([A-Z0-9]{3,20})["']?\s+(?:for|pour|para|per|für)\s+(\d+%?\s*(?:off|de reduction|rabais|descuento|sconto|rabatt))/gi,
    // "X% off with XXXXX"
    /(\d+%?\s*(?:off|de reduction|rabais))\s+(?:with|avec|con|mit|met)\s+["']?([A-Z0-9]{3,20})["']?/gi,
    // "promo code: XXXXX"
    /(?:promo|discount|coupon|voucher|rabatt|reduction)\s*code\s*[:\-=]?\s*["']?([A-Z0-9]{3,25})["']?/gi,
    // Standalone codes in quotes
    /["']([A-Z]{2,}[0-9]+[A-Z0-9]*)["']/g,
    /["']([A-Z0-9]{2,}[0-9]{2,}[A-Z0-9]*)["']/g,
    // Code at end of line after colon
    /[:\-]\s*([A-Z0-9]{4,20})\s*$/gm,
    // Brand-specific patterns (BRAND + numbers)
    /\b((?:ZALANDO|ASOS|SHEIN|NIKE|ADIDAS|GYMSHARK|HELLOFRESH|NORDVPN)[A-Z0-9]*\d+[A-Z0-9]*)\b/gi,
    // Influencer codes (NAME + numbers)
    /\b([A-Z]{2,12}\d{1,4})\b/g,
    // Alphanumeric codes in specific formats
    /\b([A-Z]{2,4}[0-9]{2,4}[A-Z]{0,4})\b/g,
    /\b([A-Z0-9]{6,12})\b/g,
];
// Words that look like codes but aren't
const FALSE_POSITIVES = new Set([
    'http', 'https', 'www', 'com', 'org', 'net', 'html', 'json', 'xml',
    'gmail', 'yahoo', 'outlook', 'hotmail', 'mail',
    'facebook', 'instagram', 'twitter', 'tiktok', 'youtube', 'linkedin',
    'iphone', 'android', 'windows', 'macos', 'linux',
    'january', 'february', 'march', 'april', 'june', 'july', 'august',
    'september', 'october', 'november', 'december',
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
    'for', 'the', 'and', 'but', 'with', 'from', 'this', 'that', 'what', 'when',
    'comment', 'share', 'like', 'follow', 'subscribe',
    'link', 'bio', 'description', 'video', 'post', 'story',
    'new', 'best', 'top', 'free', 'sale', 'shop', 'buy', 'now', 'today',
]);
/**
 * Extract promo codes from text
 */
function extractCodes(text) {
    const codes = new Map();
    const upperText = text.toUpperCase();
    const lowerText = text.toLowerCase();
    // Check if text contains promo-related keywords
    const allKeywords = Object.values(PROMO_KEYWORDS).flat();
    const hasPromoContext = allKeywords.some(kw => lowerText.includes(kw));
    // Extract using patterns
    for (const pattern of CODE_PATTERNS) {
        const matches = text.matchAll(new RegExp(pattern));
        for (const match of matches) {
            const code = (match[1] || match[2] || '').toUpperCase().trim();
            if (isValidCode(code)) {
                const existing = codes.get(code);
                const discount = extractDiscount(match[0]);
                const merchant = identifyMerchant(text, code);
                const confidence = calculateConfidence(code, hasPromoContext, discount, merchant);
                if (!existing || confidence > existing.confidence) {
                    codes.set(code, {
                        code,
                        merchant,
                        discount,
                        context: match[0].slice(0, 100),
                        confidence,
                    });
                }
            }
        }
    }
    return Array.from(codes.values())
        .filter(c => c.confidence >= 0.3)
        .sort((a, b) => b.confidence - a.confidence);
}
/**
 * Check if a string is a valid promo code
 */
function isValidCode(code) {
    if (!code || code.length < 3 || code.length > 25) {
        return false;
    }
    // Must contain at least one letter
    if (!/[A-Z]/.test(code)) {
        return false;
    }
    // Filter out false positives
    if (FALSE_POSITIVES.has(code.toLowerCase())) {
        return false;
    }
    // Filter out URLs
    if (code.includes('HTTP') || code.includes('WWW') || code.includes('.COM')) {
        return false;
    }
    // Filter out email-like patterns
    if (code.includes('@')) {
        return false;
    }
    // Filter out pure words (must have numbers or be a known brand pattern)
    if (/^[A-Z]+$/.test(code) && code.length > 10) {
        // Long all-letter codes are suspicious
        const isKnownBrand = KNOWN_MERCHANTS.some(m => code.toLowerCase().includes(m.slice(0, 5)));
        if (!isKnownBrand) {
            return false;
        }
    }
    return true;
}
/**
 * Extract discount amount from context
 */
function extractDiscount(context) {
    // Match percentage
    const percentMatch = context.match(/(\d+)\s*%/);
    if (percentMatch) {
        return `${percentMatch[1]}%`;
    }
    // Match currency amount
    const amountMatch = context.match(/(\d+)\s*(?:€|£|\$|EUR|GBP|USD)/i);
    if (amountMatch) {
        return `${amountMatch[1]}€`;
    }
    // Match "X off"
    const offMatch = context.match(/(\d+)\s*(?:off|de reduction|rabais)/i);
    if (offMatch) {
        return `${offMatch[1]} off`;
    }
    // Free shipping
    if (/free\s*(?:shipping|delivery)|livraison\s*gratuite/i.test(context)) {
        return 'Free shipping';
    }
    return undefined;
}
/**
 * Identify merchant from context
 */
function identifyMerchant(text, code) {
    const lowerText = text.toLowerCase();
    const lowerCode = code.toLowerCase();
    // Check if code contains merchant name
    for (const merchant of KNOWN_MERCHANTS) {
        if (lowerCode.includes(merchant.slice(0, 4))) {
            return merchant;
        }
    }
    // Find merchant mentioned closest to code
    const codeIndex = lowerText.indexOf(lowerCode);
    if (codeIndex > -1) {
        // Get context around code (200 chars before and after)
        const start = Math.max(0, codeIndex - 200);
        const end = Math.min(lowerText.length, codeIndex + 200);
        const context = lowerText.slice(start, end);
        // Find closest merchant mention
        let closestMerchant;
        let closestDistance = Infinity;
        for (const merchant of KNOWN_MERCHANTS) {
            const merchantIndex = context.indexOf(merchant);
            if (merchantIndex > -1) {
                const distance = Math.abs(merchantIndex - (codeIndex - start));
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestMerchant = merchant;
                }
            }
        }
        if (closestMerchant) {
            return closestMerchant;
        }
    }
    // Fallback: any merchant in text
    for (const merchant of KNOWN_MERCHANTS) {
        if (lowerText.includes(merchant)) {
            return merchant;
        }
    }
    return undefined;
}
/**
 * Calculate confidence score for a code
 */
function calculateConfidence(code, hasPromoContext, discount, merchant) {
    let confidence = 0.3;
    // Promo context increases confidence
    if (hasPromoContext) {
        confidence += 0.2;
    }
    // Discount mentioned increases confidence
    if (discount) {
        confidence += 0.2;
    }
    // Known merchant increases confidence
    if (merchant) {
        confidence += 0.15;
    }
    // Code format analysis
    const hasNumbers = /\d/.test(code);
    const hasLetters = /[A-Z]/.test(code);
    // Alphanumeric codes are more likely to be real
    if (hasNumbers && hasLetters) {
        confidence += 0.1;
    }
    // Reasonable length
    if (code.length >= 5 && code.length <= 15) {
        confidence += 0.05;
    }
    // Common promo code formats
    if (/^[A-Z]+\d+$/.test(code) || /^\d+[A-Z]+$/.test(code)) {
        confidence += 0.1;
    }
    return Math.min(confidence, 1);
}
/**
 * Batch extract codes from multiple texts
 */
function extractCodesFromMultiple(texts) {
    const allCodes = new Map();
    for (const text of texts) {
        const codes = extractCodes(text);
        for (const code of codes) {
            const existing = allCodes.get(code.code);
            if (!existing || code.confidence > existing.confidence) {
                allCodes.set(code.code, code);
            }
        }
    }
    return Array.from(allCodes.values())
        .sort((a, b) => b.confidence - a.confidence);
}
/**
 * Normalize a promo code (uppercase, remove spaces, etc.)
 */
function normalizeCode(code) {
    return code
        .toUpperCase()
        .trim()
        .replace(/\s+/g, '')
        .replace(/[^A-Z0-9]/g, '');
}
exports.default = extractCodes;
//# sourceMappingURL=codeExtractor.js.map
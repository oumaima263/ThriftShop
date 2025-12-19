/**
 * DealDrop Shared Types & Utilities
 * Used across web, extension, mobile, and API
 */
// ============================================
// LOCALE & TRANSLATION
// ============================================
export const EU_LOCALES = [
    'en', 'fr', 'de', 'es', 'it', 'pt', 'nl', 'pl',
    'bg', 'cs', 'da', 'el', 'et', 'fi', 'hr', 'hu',
    'ga', 'lt', 'lv', 'mt', 'ro', 'sk', 'sl', 'sv'
];
export const EU_COUNTRIES = [
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE',
    'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV',
    'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
    'SI', 'ES', 'SE'
];
export const LOCALE_NAMES = {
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
export function formatDiscount(code) {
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
export function isCodeValid(code) {
    if (!code.isActive)
        return false;
    if (code.verificationStatus === 'INVALID' || code.verificationStatus === 'EXPIRED')
        return false;
    const now = new Date();
    if (code.validFrom && new Date(code.validFrom) > now)
        return false;
    if (code.validUntil && new Date(code.validUntil) < now)
        return false;
    return true;
}
/**
 * Calculate code quality score (for sorting)
 */
export function calculateCodeScore(code) {
    let score = 0;
    // Success rate (0-40 points)
    score += code.successRate * 40;
    // Discount value (0-30 points)
    if (code.discountType === 'PERCENTAGE') {
        score += Math.min(code.discountValue, 50) * 0.6; // Max 30 for 50%+
    }
    else if (code.discountType === 'FIXED_AMOUNT') {
        score += Math.min(code.discountValue, 50) * 0.6; // Max 30 for €50+
    }
    else if (code.discountType === 'FREE_SHIPPING') {
        score += 15;
    }
    // Verification status (0-20 points)
    if (code.verificationStatus === 'VERIFIED') {
        score += 20;
    }
    else if (code.verificationStatus === 'PENDING') {
        score += 10;
    }
    // Freshness (0-10 points)
    const daysSinceUpdate = Math.floor((Date.now() - new Date(code.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
    score += Math.max(0, 10 - daysSinceUpdate);
    return score;
}
/**
 * Sort codes by quality
 */
export function sortCodesByQuality(codes) {
    return [...codes].sort((a, b) => calculateCodeScore(b) - calculateCodeScore(a));
}
//# sourceMappingURL=index.js.map
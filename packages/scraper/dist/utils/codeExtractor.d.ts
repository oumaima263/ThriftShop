/**
 * Universal Promo Code Extractor
 *
 * Extracts promo codes from any text (video descriptions, comments, posts, etc.)
 * Supports multiple languages and formats
 */
export interface CodeMatch {
    code: string;
    merchant?: string;
    discount?: string;
    context?: string;
    confidence: number;
}
/**
 * Extract promo codes from text
 */
export declare function extractCodes(text: string): CodeMatch[];
/**
 * Batch extract codes from multiple texts
 */
export declare function extractCodesFromMultiple(texts: string[]): CodeMatch[];
/**
 * Normalize a promo code (uppercase, remove spaces, etc.)
 */
export declare function normalizeCode(code: string): string;
export default extractCodes;
//# sourceMappingURL=codeExtractor.d.ts.map
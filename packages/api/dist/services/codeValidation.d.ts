/**
 * Code Validation Service
 *
 * Swift testing and validation of promo codes
 * We recognize codes can expire quickly, so we:
 * 1. Validate codes within minutes of discovery
 * 2. Re-validate regularly (every minute for active codes)
 * 3. Remove expired codes promptly
 */
interface ValidationResult {
    valid: boolean;
    status: 'VERIFIED' | 'EXPIRED' | 'INVALID' | 'PARTIAL' | 'CONDITIONAL' | 'PENDING';
    message: string;
    details?: {
        discountApplied?: number;
        errorMessage?: string;
        conditions?: string[];
    };
}
/**
 * Validate a promo code
 */
export declare function validateCode(code: string, merchantId: string, cartValue?: number): Promise<ValidationResult>;
/**
 * Process newly discovered codes
 * Goal: Get codes out within MINUTES of discovery
 */
export declare function processNewCode(codeId: string): Promise<void>;
/**
 * Batch validate codes (run every minute)
 */
export declare function batchValidateCodes(): Promise<{
    validated: number;
    expired: number;
    failed: number;
}>;
export {};
//# sourceMappingURL=codeValidation.d.ts.map
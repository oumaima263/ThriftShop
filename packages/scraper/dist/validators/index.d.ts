/**
 * Code Validator
 *
 * Validates codes every minute to ensure freshness
 * Quickly removes expired codes
 */
export declare class CodeValidator {
    /**
     * Validate all active codes
     */
    validateAllActive(): Promise<{
        validated: number;
        expired: number;
        failed: number;
    }>;
    /**
     * Mark a code as expired
     */
    markExpired(codeId: string): Promise<void>;
}
//# sourceMappingURL=index.d.ts.map
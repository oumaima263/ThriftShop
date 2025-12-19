/**
 * Code Processor
 *
 * Processes discovered codes through the pipeline:
 * DISCOVER -> EVALUATE -> TEST -> PUBLISH
 *
 * Goal: Get codes published within MINUTES of discovery
 */
interface DiscoveredCode {
    code: string;
    source: string;
    sourceUrl?: string;
    sourceInfluencer?: string;
    sourceContext?: string;
    discountType?: string;
    discountValue?: number;
    merchantHint?: string;
    merchantDomain?: string;
    description?: string;
    validUntil?: Date | null;
    isExclusive?: boolean;
    isDirectFromMerchant?: boolean;
    emailSource?: string;
    rawText?: string;
}
interface ProcessResult {
    approved: boolean;
    published: boolean;
    reason?: string;
}
export declare class CodeProcessor {
    /**
     * Process a discovered code
     */
    processCode(code: DiscoveredCode): Promise<ProcessResult>;
    /**
     * Find merchant from code data
     */
    private findMerchant;
    /**
     * Quick quality check before processing
     */
    private quickQualityCheck;
    /**
     * Check if new source is more reliable than existing
     */
    private isMoreReliableSource;
}
export {};
//# sourceMappingURL=processor.d.ts.map
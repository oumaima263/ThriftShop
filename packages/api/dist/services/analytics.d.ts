/**
 * Analytics Service
 *
 * PRIVACY COMMITMENT:
 * - We track minimal, anonymized data
 * - We do NOT sell personal information
 * - We do NOT track individual user behavior
 * - All analytics are aggregated
 */
import type { Request } from 'express';
/**
 * Track code usage (privacy-respecting)
 */
export declare function trackUsage(codeId: string, usageType: 'VIEW' | 'COPY' | 'CLICK' | 'APPLY' | 'FEEDBACK', req: Request, additionalData?: {
    success?: boolean;
    savings?: number;
    platform?: string;
}): Promise<void>;
/**
 * Get public stats (transparency)
 */
export declare function getPublicStats(): Promise<object>;
//# sourceMappingURL=analytics.d.ts.map
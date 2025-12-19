/**
 * Centralized Logging Service
 *
 * Logs all errors and conversion events across the entire system
 */
import type { Request } from 'express';
export interface LogErrorParams {
    type: string;
    message: string;
    stack?: string;
    platform: 'WEB_EXTENSION' | 'MOBILE_APP' | 'WEBSITE' | 'API' | 'SCRAPER';
    version?: string;
    sessionId?: string;
    userId?: string;
    deviceType?: string;
    browser?: string;
    browserVersion?: string;
    os?: string;
    osVersion?: string;
    url?: string;
    domain?: string;
    metadata?: Record<string, any>;
    req?: Request;
}
export interface LogConversionParams {
    merchantId?: string;
    domain: string;
    userId?: string;
    sessionId?: string;
    platform: 'WEB_EXTENSION' | 'MOBILE_APP' | 'WEBSITE';
    codeId?: string;
    orderValue?: number;
    savings?: number;
    hadAffiliateCookie: boolean;
    affiliateNetworkId?: string;
    cookieDetectedAt?: Date;
    detectionMethod: 'EXTENSION_AUTO_APPLY' | 'MOBILE_ACCESSIBILITY' | 'MOBILE_KEYBOARD' | 'WEB_MANUAL' | 'API_WEBHOOK' | 'MANUAL_REPORT';
    userAgent?: string;
    ipAddress?: string;
    country?: string;
    deviceType?: string;
    metadata?: Record<string, any>;
    req?: Request;
}
/**
 * Log an error to the database
 */
export declare function logError(params: LogErrorParams): Promise<void>;
/**
 * Log a conversion event (payment without affiliate cookie)
 */
export declare function logConversion(params: LogConversionParams): Promise<void>;
//# sourceMappingURL=loggingService.d.ts.map
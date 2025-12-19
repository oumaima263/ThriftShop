"use strict";
/**
 * Centralized Logging Service
 *
 * Logs all errors and conversion events across the entire system
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.logError = logError;
exports.logConversion = logConversion;
const database_1 = require("@dealdrop/database");
/**
 * Log an error to the database
 */
async function logError(params) {
    try {
        // Extract user info from request if provided
        let userId = params.userId;
        let sessionId = params.sessionId;
        let ipAddress;
        let userAgent;
        if (params.req) {
            userId = userId || params.req.headers['x-user-id'];
            sessionId = sessionId || params.req.headers['x-session-id'];
            ipAddress = anonymizeIP(params.req.ip || params.req.socket.remoteAddress);
            userAgent = params.req.headers['user-agent'];
        }
        await database_1.prisma.errorLog.create({
            data: {
                type: params.type,
                message: params.message.substring(0, 1000), // Limit message length
                stack: params.stack ? params.stack.substring(0, 5000) : undefined,
                platform: params.platform,
                version: params.version,
                sessionId,
                userId,
                deviceType: params.deviceType,
                browser: params.browser || extractBrowser(userAgent),
                browserVersion: params.browserVersion || extractBrowserVersion(userAgent),
                os: params.os || extractOS(userAgent),
                osVersion: params.osVersion,
                url: anonymizeURL(params.url),
                domain: params.domain,
                metadata: params.metadata || {},
                status: 'NEW',
            },
        });
    }
    catch (error) {
        // Fallback to console if database logging fails
        console.error('Failed to log error to database:', error);
        console.error('Original error:', params);
    }
}
/**
 * Log a conversion event (payment without affiliate cookie)
 */
async function logConversion(params) {
    try {
        // Extract user info from request if provided
        let userId = params.userId;
        let sessionId = params.sessionId;
        let ipAddress = params.ipAddress;
        let userAgent = params.userAgent;
        let country = params.country;
        if (params.req) {
            userId = userId || params.req.headers['x-user-id'];
            sessionId = sessionId || params.req.headers['x-session-id'];
            ipAddress = ipAddress || anonymizeIP(params.req.ip || params.req.socket.remoteAddress);
            userAgent = userAgent || params.req.headers['user-agent'];
            country = country || params.req.headers['cf-ipcountry'] ||
                params.req.headers['x-country'];
        }
        const conversionLog = await database_1.prisma.conversionLog.create({
            data: {
                merchantId: params.merchantId,
                domain: params.domain,
                userId,
                sessionId,
                platform: params.platform,
                codeId: params.codeId,
                orderValue: params.orderValue,
                savings: params.savings,
                hadAffiliateCookie: params.hadAffiliateCookie,
                affiliateNetworkId: params.affiliateNetworkId,
                cookieDetectedAt: params.cookieDetectedAt,
                detectionMethod: params.detectionMethod,
                userAgent,
                ipAddress,
                country,
                deviceType: params.deviceType,
                metadata: params.metadata || {},
                status: 'NEW',
            },
        });
        // Collect anonymized purchase behavior data (if user consented)
        if (userId && (params.orderValue || params.savings)) {
            try {
                const user = await database_1.prisma.user.findUnique({
                    where: { id: userId },
                    select: { dataCollectionConsent: true },
                });
                // Only collect if user has consented
                if (user?.dataCollectionConsent) {
                    const { collectFromConversionLog } = await Promise.resolve().then(() => __importStar(require('./purchaseBehaviorData')));
                    await collectFromConversionLog(conversionLog);
                }
            }
            catch (error) {
                // Non-blocking: don't fail conversion logging if data collection fails
                console.warn('Failed to collect purchase behavior data:', error);
            }
        }
    }
    catch (error) {
        // Fallback to console if database logging fails
        console.error('Failed to log conversion to database:', error);
        console.error('Original conversion data:', params);
    }
}
/**
 * Anonymize IP address (keep only first 2 octets)
 */
function anonymizeIP(ip) {
    if (!ip)
        return undefined;
    // IPv4
    if (ip.includes('.')) {
        const parts = ip.split('.');
        if (parts.length === 4) {
            return `${parts[0]}.${parts[1]}.0.0`;
        }
    }
    // IPv6 - keep first 4 segments
    if (ip.includes(':')) {
        const parts = ip.split(':');
        return parts.slice(0, 4).join(':') + '::';
    }
    return ip;
}
/**
 * Anonymize URL (remove query params and user-specific paths)
 */
function anonymizeURL(url) {
    if (!url)
        return undefined;
    try {
        const parsed = new URL(url);
        // Remove query params
        parsed.search = '';
        // Remove user-specific paths (keep only domain and main path)
        const pathParts = parsed.pathname.split('/');
        if (pathParts.length > 3) {
            parsed.pathname = '/' + pathParts[1] + '/' + pathParts[2];
        }
        return parsed.toString();
    }
    catch {
        return url;
    }
}
/**
 * Extract browser name from user agent
 */
function extractBrowser(userAgent) {
    if (!userAgent)
        return undefined;
    if (userAgent.includes('Chrome') && !userAgent.includes('Edg'))
        return 'Chrome';
    if (userAgent.includes('Firefox'))
        return 'Firefox';
    if (userAgent.includes('Safari') && !userAgent.includes('Chrome'))
        return 'Safari';
    if (userAgent.includes('Edg'))
        return 'Edge';
    if (userAgent.includes('Opera'))
        return 'Opera';
    return undefined;
}
/**
 * Extract browser version from user agent
 */
function extractBrowserVersion(userAgent) {
    if (!userAgent)
        return undefined;
    const match = userAgent.match(/(?:Chrome|Firefox|Safari|Edg|Opera)\/(\d+)/);
    return match ? match[1] : undefined;
}
/**
 * Extract OS from user agent
 */
function extractOS(userAgent) {
    if (!userAgent)
        return undefined;
    if (userAgent.includes('Windows'))
        return 'Windows';
    if (userAgent.includes('Mac OS X') || userAgent.includes('Macintosh'))
        return 'macOS';
    if (userAgent.includes('Linux'))
        return 'Linux';
    if (userAgent.includes('Android'))
        return 'Android';
    if (userAgent.includes('iOS') || userAgent.includes('iPhone') || userAgent.includes('iPad'))
        return 'iOS';
    return undefined;
}
//# sourceMappingURL=loggingService.js.map
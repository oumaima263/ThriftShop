"use strict";
/**
 * Centralized Logging Service
 *
 * Logs all errors and conversion events across the entire system
 */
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
        await database_1.prisma.conversionLog.create({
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
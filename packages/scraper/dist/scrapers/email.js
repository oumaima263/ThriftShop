"use strict";
/**
 * Email Newsletter Scraper
 *
 * Monitors email inboxes for promo codes from:
 * - Brand newsletters
 * - Marketing emails
 * - Exclusive subscriber deals
 *
 * Note: Requires email inbox access (IMAP or email API)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailScraper = void 0;
const codeExtractor_1 = require("../utils/codeExtractor");
// Email-specific code patterns
const EMAIL_CODE_PATTERNS = [
    /(?:your\s+)?(?:exclusive\s+)?code[\s:]+["']?([A-Z0-9]{3,20})["']?/gi,
    /use\s+(?:code\s+)?["']?([A-Z0-9]{3,20})["']?\s+at\s+checkout/gi,
    /(?:promo|discount|coupon)\s+code[\s:]+["']?([A-Z0-9]{3,20})["']?/gi,
    /code[\s:]+<[^>]*>([A-Z0-9]{3,20})</gi,
    /subscriber\s+(?:only\s+)?code[\s:]+["']?([A-Z0-9]{3,20})["']?/gi,
];
class EmailScraper {
    async scrape(config) {
        const discoveredCodes = [];
        try {
            // Get emails from configured inbox
            const emails = await this.fetchEmails(config);
            for (const email of emails) {
                const codes = await this.processEmail(email);
                discoveredCodes.push(...codes);
            }
        }
        catch (error) {
            console.error('Email scraper error:', error);
        }
        return discoveredCodes;
    }
    /**
     * Process a single email for promo codes
     */
    async processEmail(email) {
        const codes = [];
        const { subject, body, from, date } = email;
        // Combine subject and body for searching
        const fullText = `${subject} ${body}`;
        // Extract codes
        const foundCodes = (0, codeExtractor_1.extractCodes)(fullText);
        for (const codeMatch of foundCodes) {
            const code = (0, codeExtractor_1.normalizeCode)(codeMatch.code);
            const discount = this.parseDiscount(fullText);
            const merchant = this.inferMerchant(from, subject, body);
            const expiry = this.parseExpiry(fullText);
            codes.push({
                code: (0, codeExtractor_1.normalizeCode)(codeMatch.code),
                source: 'EMAIL_NEWSLETTER',
                sourceContext: 'email_newsletter',
                emailSource: from,
                discountType: discount.type,
                discountValue: discount.value,
                merchantHint: merchant,
                validUntil: expiry,
                description: subject,
                isExclusive: this.isExclusive(fullText),
            });
        }
        return codes;
    }
    /**
     * Fetch emails from inbox (placeholder - implement with actual email service)
     */
    async fetchEmails(config) {
        // In production, this would connect to:
        // - Gmail API
        // - IMAP server
        // - Outlook API
        // - Or dedicated email inbox service
        // For now, return empty array
        // Implementation depends on email service being used
        return [];
    }
    parseDiscount(text) {
        const patterns = [
            { regex: /(\d+)%\s*off/i, type: 'PERCENTAGE' },
            { regex: /save\s*(\d+)%/i, type: 'PERCENTAGE' },
            { regex: /\$(\d+)\s*off/i, type: 'FIXED_AMOUNT' },
            { regex: /€(\d+)\s*off/i, type: 'FIXED_AMOUNT' },
            { regex: /free\s*shipping/i, type: 'FREE_SHIPPING', value: 0 },
            { regex: /free\s*gift/i, type: 'FREE_GIFT', value: 0 },
        ];
        for (const { regex, type, value } of patterns) {
            const match = text.match(regex);
            if (match) {
                return { type, value: value !== undefined ? value : parseInt(match[1]) };
            }
        }
        return { type: 'PERCENTAGE', value: 0 };
    }
    inferMerchant(from, subject, body) {
        // Extract domain from sender email
        const emailMatch = from.match(/@([a-zA-Z0-9-]+)\./);
        if (emailMatch) {
            return emailMatch[1].charAt(0).toUpperCase() + emailMatch[1].slice(1);
        }
        // Check for brand mentions in subject
        const brandPatterns = [
            /from\s+([A-Z][a-zA-Z0-9]+)/i,
            /([A-Z][a-zA-Z0-9]+)\s+newsletter/i,
        ];
        for (const pattern of brandPatterns) {
            const match = subject.match(pattern);
            if (match)
                return match[1];
        }
        return null;
    }
    parseExpiry(text) {
        const patterns = [
            /expires?\s*:?\s*(\w+\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s*\d{4})?)/i,
            /valid\s*(?:until|through)\s*:?\s*(\w+\s+\d{1,2})/i,
            /ends?\s*:?\s*(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i,
            /(\d+)\s*hours?\s*only/i,
            /(\d+)\s*days?\s*(?:only|left)/i,
        ];
        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                // Handle relative times
                if (match[0].includes('hour')) {
                    const hours = parseInt(match[1]);
                    return new Date(Date.now() + hours * 60 * 60 * 1000);
                }
                if (match[0].includes('day')) {
                    const days = parseInt(match[1]);
                    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
                }
                // Try parsing as date
                const date = new Date(match[1]);
                if (!isNaN(date.getTime()))
                    return date;
            }
        }
        return null;
    }
    isExclusive(text) {
        const exclusiveKeywords = [
            'exclusive',
            'subscriber only',
            'members only',
            'vip',
            'special offer',
            'just for you',
            'private sale',
        ];
        const lowerText = text.toLowerCase();
        return exclusiveKeywords.some(kw => lowerText.includes(kw));
    }
}
exports.EmailScraper = EmailScraper;
//# sourceMappingURL=email.js.map
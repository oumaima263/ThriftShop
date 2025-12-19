"use strict";
/**
 * Website Scraper
 *
 * Discovers promo codes from:
 * - Coupon aggregator sites (RetailMeNot, Groupon, etc.)
 * - Brand websites (official promo pages)
 * - Brand blogs (announcement posts)
 * - Forums and communities (Reddit, etc.)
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
exports.WebsiteScraper = void 0;
const cheerio = __importStar(require("cheerio"));
const codeExtractor_1 = require("../utils/codeExtractor");
// Selectors for common coupon sites
const SITE_CONFIGS = {
    'retailmenot.com': {
        codeSelector: '[data-coupon-code], .coupon-code, .code',
        discountSelector: '.offer-title, .discount-amount',
        merchantSelector: '.merchant-name, .store-name',
        expirySelector: '.expiry-date, .expires',
    },
    'groupon.com': {
        codeSelector: '.coupon-code, .promo-code',
        discountSelector: '.discount-percent, .savings',
        merchantSelector: '.merchant, .deal-title',
        expirySelector: '.expiration',
    },
    'coupons.com': {
        codeSelector: '.coupon-code',
        discountSelector: '.offer-value',
        merchantSelector: '.brand-name',
        expirySelector: '.exp-date',
    },
    // Generic fallback
    'default': {
        codeSelector: '[class*="code"], [class*="coupon"], [data-code]',
        discountSelector: '[class*="discount"], [class*="saving"], [class*="percent"]',
        merchantSelector: '[class*="brand"], [class*="store"], [class*="merchant"]',
        expirySelector: '[class*="expir"], [class*="valid"]',
    },
};
// Generic code patterns for any website
const WEBSITE_CODE_PATTERNS = [
    /(?:code|coupon|promo)[\s:]+["']?([A-Z0-9]{3,20})["']?/gi,
    /["']([A-Z0-9]{4,15})["']\s*(?:for|to\s+get|saves?)/gi,
    /copy\s+code[\s:]+([A-Z0-9]{3,20})/gi,
];
class WebsiteScraper {
    async scrape(config) {
        const discoveredCodes = [];
        try {
            switch (config.type) {
                case 'COUPON_SITE':
                    return this.scrapeCouponSite(config);
                case 'BRAND_WEBSITE':
                    return this.scrapeBrandSite(config);
                case 'BRAND_BLOG':
                    return this.scrapeBlog(config);
                case 'FORUM':
                    return this.scrapeForum(config);
                default:
                    return this.scrapeGeneric(config);
            }
        }
        catch (error) {
            console.error('Website scraper error:', error);
            return [];
        }
    }
    /**
     * Scrape a coupon aggregator site
     */
    async scrapeCouponSite(config) {
        const codes = [];
        const url = config.url;
        try {
            const html = await this.fetchPage(url);
            const $ = cheerio.load(html);
            // Get site-specific config or default
            const hostname = new URL(url).hostname.replace('www.', '');
            const siteConfig = SITE_CONFIGS[hostname] || SITE_CONFIGS.default;
            // Find all coupon elements
            $(siteConfig.codeSelector).each((_, element) => {
                const codeEl = $(element);
                const code = codeEl.text().trim() || codeEl.attr('data-coupon-code') || codeEl.attr('data-code');
                if (!code || code.length < 3 || code.length > 20)
                    return;
                // Get associated discount
                const parent = codeEl.closest('[class*="coupon"], [class*="offer"], [class*="deal"], li, article, div');
                const discountText = parent.find(siteConfig.discountSelector).first().text();
                const discount = this.parseDiscount(discountText);
                // Get merchant
                const merchantText = parent.find(siteConfig.merchantSelector).first().text();
                // Get expiry
                const expiryText = parent.find(siteConfig.expirySelector).first().text();
                const expiry = this.parseExpiry(expiryText);
                // Get description
                const description = parent.find('.description, .offer-text, .terms').first().text().trim();
                codes.push({
                    code: (0, codeExtractor_1.normalizeCode)(code),
                    source: 'WEBSITE_SCRAPE',
                    sourceUrl: url,
                    sourceContext: 'coupon_site',
                    discountType: discount.type,
                    discountValue: discount.value,
                    merchantHint: merchantText.trim() || null,
                    validUntil: expiry,
                    description: description.substring(0, 500),
                });
            });
        }
        catch (error) {
            console.error(`Error scraping coupon site ${url}:`, error);
        }
        return codes;
    }
    /**
     * Scrape a brand's official website for promo codes
     */
    async scrapeBrandSite(config) {
        const codes = [];
        const url = config.url;
        try {
            const html = await this.fetchPage(url);
            const $ = cheerio.load(html);
            // Look for promo banners and announcement sections
            const promoSelectors = [
                '[class*="promo"]',
                '[class*="banner"]',
                '[class*="offer"]',
                '[class*="discount"]',
                '[class*="sale"]',
                'header',
                '.hero',
                '.announcement',
            ];
            const searchAreas = $(promoSelectors.join(', '));
            searchAreas.each((_, area) => {
                const text = $(area).text();
                const foundCodes = (0, codeExtractor_1.extractCodes)(text);
                for (const codeMatch of foundCodes) {
                    const discount = this.parseDiscount(text);
                    codes.push({
                        code: (0, codeExtractor_1.normalizeCode)(codeMatch.code),
                        source: 'BRAND_WEBSITE',
                        sourceUrl: url,
                        sourceContext: 'brand_official',
                        discountType: discount.type,
                        discountValue: discount.value,
                        isDirectFromMerchant: true,
                        merchantDomain: new URL(url).hostname.replace('www.', ''),
                    });
                }
            });
        }
        catch (error) {
            console.error(`Error scraping brand site ${url}:`, error);
        }
        return codes;
    }
    /**
     * Scrape a brand blog for promo code announcements
     */
    async scrapeBlog(config) {
        const codes = [];
        const url = config.url;
        try {
            const html = await this.fetchPage(url);
            const $ = cheerio.load(html);
            // Look for blog posts about promotions
            const articles = $('article, .post, .blog-post, .entry');
            articles.each((_, article) => {
                const articleEl = $(article);
                const title = articleEl.find('h1, h2, .title').first().text();
                const content = articleEl.find('.content, .body, p').text();
                // Skip if not promotion-related
                const promoKeywords = ['promo', 'discount', 'code', 'save', 'off', 'deal', 'coupon'];
                const titleLower = title.toLowerCase();
                if (!promoKeywords.some(kw => titleLower.includes(kw)))
                    return;
                const foundCodes = (0, codeExtractor_1.extractCodes)(content);
                for (const codeMatch of foundCodes) {
                    const discount = this.parseDiscount(content);
                    codes.push({
                        code: (0, codeExtractor_1.normalizeCode)(codeMatch.code),
                        source: 'BRAND_BLOG',
                        sourceUrl: url,
                        sourceContext: 'brand_blog',
                        discountType: discount.type,
                        discountValue: discount.value,
                        description: title.substring(0, 200),
                    });
                }
            });
        }
        catch (error) {
            console.error(`Error scraping blog ${url}:`, error);
        }
        return codes;
    }
    /**
     * Scrape forum/community for user-shared codes
     */
    async scrapeForum(config) {
        const codes = [];
        const url = config.url;
        try {
            const html = await this.fetchPage(url);
            const $ = cheerio.load(html);
            // Common forum post selectors
            const posts = $('.post, .comment, .thread, .message, article');
            posts.each((_, post) => {
                const postEl = $(post);
                const content = postEl.text();
                const foundCodes = (0, codeExtractor_1.extractCodes)(content);
                for (const codeMatch of foundCodes) {
                    const discount = this.parseDiscount(content);
                    codes.push({
                        code: (0, codeExtractor_1.normalizeCode)(codeMatch.code),
                        source: 'COMMUNITY_FORUM',
                        sourceUrl: url,
                        sourceContext: 'forum_post',
                        discountType: discount.type,
                        discountValue: discount.value,
                    });
                }
            });
        }
        catch (error) {
            console.error(`Error scraping forum ${url}:`, error);
        }
        return codes;
    }
    /**
     * Generic scraping for any website
     */
    async scrapeGeneric(config) {
        const codes = [];
        const url = config.url;
        const selectors = config.selectors || {};
        try {
            const html = await this.fetchPage(url);
            const $ = cheerio.load(html);
            const codeSelector = selectors.code || SITE_CONFIGS.default.codeSelector;
            $(codeSelector).each((_, element) => {
                const code = $(element).text().trim();
                if (code && code.length >= 3 && code.length <= 20) {
                    codes.push({
                        code: (0, codeExtractor_1.normalizeCode)(code),
                        source: 'WEBSITE_SCRAPE',
                        sourceUrl: url,
                    });
                }
            });
            // Also try pattern matching on full page
            const pageText = $('body').text();
            const patternCodes = (0, codeExtractor_1.extractCodes)(pageText);
            for (const codeMatch of patternCodes) {
                if (!codes.some(c => c.code === (0, codeExtractor_1.normalizeCode)(codeMatch.code))) {
                    codes.push({
                        code: (0, codeExtractor_1.normalizeCode)(codeMatch.code),
                        source: 'WEBSITE_SCRAPE',
                        sourceUrl: url,
                    });
                }
            }
        }
        catch (error) {
            console.error(`Error scraping ${url}:`, error);
        }
        return codes;
    }
    // Helper methods
    async fetchPage(url, retries = 3) {
        for (let i = 0; i < retries; i++) {
            try {
                // Create timeout signal for older Node.js versions
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 10000);
                const response = await fetch(url, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                        'Accept-Language': 'en-US,en;q=0.5',
                    },
                    signal: controller.signal,
                });
                clearTimeout(timeoutId);
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                return await response.text();
            }
            catch (error) {
                if (i === retries - 1) {
                    throw error;
                }
                // Wait before retry with exponential backoff
                await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
            }
        }
        throw new Error('Failed to fetch page after retries');
    }
    parseDiscount(text) {
        const patterns = [
            { regex: /(\d+)%\s*off/i, type: 'PERCENTAGE' },
            { regex: /save\s*(\d+)%/i, type: 'PERCENTAGE' },
            { regex: /(\d+)\s*percent/i, type: 'PERCENTAGE' },
            { regex: /\$(\d+)\s*off/i, type: 'FIXED_AMOUNT' },
            { regex: /€(\d+)\s*off/i, type: 'FIXED_AMOUNT' },
            { regex: /£(\d+)\s*off/i, type: 'FIXED_AMOUNT' },
            { regex: /free\s*shipping/i, type: 'FREE_SHIPPING', value: 0 },
        ];
        for (const { regex, type, value } of patterns) {
            const match = text.match(regex);
            if (match) {
                return { type, value: value !== undefined ? value : parseInt(match[1]) };
            }
        }
        return { type: 'PERCENTAGE', value: 0 };
    }
    parseExpiry(text) {
        if (!text)
            return null;
        // Common date formats
        const patterns = [
            /expires?\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/i,
            /valid\s*(?:until|through)\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/i,
            /ends?\s*:?\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/i,
        ];
        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                const date = new Date(match[1]);
                if (!isNaN(date.getTime()))
                    return date;
            }
        }
        return null;
    }
}
exports.WebsiteScraper = WebsiteScraper;
//# sourceMappingURL=websites.js.map
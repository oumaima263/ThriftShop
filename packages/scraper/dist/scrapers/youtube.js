"use strict";
/**
 * YouTube Scraper
 *
 * Extracts promo codes from:
 * - Video descriptions
 * - Video titles
 * - Pinned comments
 * - Channel about sections
 * - Community posts
 *
 * Uses YouTube Data API + web scraping for descriptions
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.YouTubeScraper = void 0;
const codeExtractor_1 = require("../utils/codeExtractor");
// Common promo code patterns in video descriptions
const PROMO_PATTERNS = [
    // Direct code mentions
    /code\s*(?:promo|reduction|rabais|discount)?\s*[:\-=>\s]+\s*["']?([A-Z0-9]{3,20})["']?/gi,
    /(?:promo|discount|coupon|voucher)\s*code\s*[:\-=>\s]+\s*["']?([A-Z0-9]{3,20})["']?/gi,
    /(?:use|utilisez?|avec)\s+(?:le\s+)?code\s+["']?([A-Z0-9]{3,20})["']?/gi,
    // Percentage/amount off with code
    /(\d+%?\s*(?:off|de reduction|rabais))\s+(?:avec|with|code)\s+["']?([A-Z0-9]{3,20})["']?/gi,
    // Link + code patterns
    /(?:lien|link)\s*[:\-]?\s*.*?code\s*[:\-]?\s*["']?([A-Z0-9]{3,20})["']?/gi,
    // French patterns
    /(?:mon\s+)?code\s+(?:promo|parrain|parrainage)\s*[:\-]?\s*["']?([A-Z0-9]{3,20})["']?/gi,
    /-?\s*(\d+(?:€|%|EUR))\s+avec\s+["']?([A-Z0-9]{3,20})["']?/gi,
    // German patterns
    /(?:gutschein|rabatt)code\s*[:\-]?\s*["']?([A-Z0-9]{3,20})["']?/gi,
    /(\d+%?\s*rabatt)\s+mit\s+["']?([A-Z0-9]{3,20})["']?/gi,
    // Spanish patterns
    /(?:codigo|cupon)\s*(?:de\s+)?(?:descuento|promocion)?\s*[:\-]?\s*["']?([A-Z0-9]{3,20})["']?/gi,
    // Italian patterns
    /(?:codice|coupon)\s*(?:sconto)?\s*[:\-]?\s*["']?([A-Z0-9]{3,20})["']?/gi,
    // Generic patterns
    /(?:code|codigo|codice|code)\s*[:\-=]\s*["']?([A-Z0-9]{3,20})["']?/gi,
    /["']([A-Z]{2,}[0-9]{1,}[A-Z0-9]*)["']\s+(?:pour|for|para|per|für)\s+\d+%/gi,
];
// Brands commonly found in influencer videos
const KNOWN_BRANDS = [
    'zalando', 'asos', 'nike', 'adidas', 'hm', 'zara', 'shein', 'prettylittlething',
    'boohoo', 'missguided', 'fashionnova', 'gymshark', 'myprotein', 'nordvpn',
    'surfshark', 'expressvpn', 'skillshare', 'squarespace', 'audible', 'hellofresh',
    'glossier', 'sephora', 'amazon', 'ebay', 'aliexpress', 'wish', 'banggood',
    'gearbest', 'yesstyle', 'romwe', 'rosegal', 'zaful', 'newchic', 'dresslily',
    'sammydress', 'lightinthebox', 'miniinthebox', 'geekbuying', 'tomtop',
    'uber', 'ubereats', 'deliveroo', 'justeat', 'doordash', 'grubhub',
    'airbnb', 'booking', 'expedia', 'hotels', 'trivago', 'kayak',
    'spotify', 'netflix', 'disney', 'hulu', 'hbo', 'paramount',
    'raycon', 'ridge', 'manscaped', 'dollar shave', 'harrys', 'native',
    'betterhelp', 'calm', 'headspace', 'noom', 'weight watchers',
    'brilliant', 'masterclass', 'coursera', 'udemy', 'domestika',
    'canva', 'grammarly', 'notion', 'dropbox', 'monday', 'asana',
];
class YouTubeScraper {
    apiKey;
    constructor() {
        this.apiKey = process.env.YOUTUBE_API_KEY || '';
    }
    async scrape(config) {
        const selectors = config.selectors || {};
        const patterns = config.patterns || {};
        const codes = [];
        try {
            switch (config.type) {
                case 'YOUTUBE_SEARCH':
                    const searchQuery = selectors.searchQuery || patterns.searchQuery || '';
                    const searchResults = await this.searchVideos(searchQuery, selectors.maxResults || 20, selectors.language);
                    for (const video of searchResults) {
                        const extracted = await this.extractCodesFromVideo(video);
                        codes.push(...extracted);
                    }
                    break;
                case 'YOUTUBE_CHANNEL':
                    const channelUrl = config.url || '';
                    const channelVideos = await this.getChannelVideos(channelUrl, selectors.maxResults || 10);
                    for (const video of channelVideos) {
                        const extracted = await this.extractCodesFromVideo(video);
                        codes.push(...extracted);
                    }
                    break;
                case 'YOUTUBE_VIDEO':
                    const video = await this.getVideoDetails(config.url || '');
                    if (video) {
                        const extracted = await this.extractCodesFromVideo(video);
                        codes.push(...extracted);
                    }
                    break;
            }
            console.log(`📺 YouTube: Found ${codes.length} codes from ${config.name}`);
        }
        catch (error) {
            console.error(`YouTube scraper error for ${config.name}:`, error);
        }
        return codes;
    }
    /**
     * Search YouTube for videos matching query
     */
    async searchVideos(query, maxResults, language) {
        if (!this.apiKey) {
            console.warn('YouTube API key not configured, using fallback scraping');
            return this.scrapeSearchResults(query, maxResults);
        }
        const params = new URLSearchParams({
            part: 'snippet',
            q: query,
            type: 'video',
            maxResults: String(maxResults),
            order: 'date', // Get recent videos
            key: this.apiKey,
        });
        if (language) {
            params.set('relevanceLanguage', language);
        }
        const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
        if (!response.ok) {
            throw new Error(`YouTube API error: ${response.statusText}`);
        }
        const data = await response.json();
        // Get full video details including description
        const videoIds = data.items.map((item) => item.id.videoId).join(',');
        return this.getMultipleVideoDetails(videoIds);
    }
    /**
     * Get videos from a specific channel
     */
    async getChannelVideos(channelId, maxResults) {
        if (!this.apiKey) {
            return [];
        }
        const params = new URLSearchParams({
            part: 'snippet',
            channelId,
            type: 'video',
            maxResults: String(maxResults),
            order: 'date',
            key: this.apiKey,
        });
        const response = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
        if (!response.ok) {
            return [];
        }
        const data = await response.json();
        const videoIds = data.items.map((item) => item.id.videoId).join(',');
        return this.getMultipleVideoDetails(videoIds);
    }
    /**
     * Get details for a single video
     */
    async getVideoDetails(videoId) {
        const videos = await this.getMultipleVideoDetails(videoId);
        return videos[0] || null;
    }
    /**
     * Get details for multiple videos
     */
    async getMultipleVideoDetails(videoIds) {
        if (!this.apiKey || !videoIds) {
            return [];
        }
        const params = new URLSearchParams({
            part: 'snippet,statistics',
            id: videoIds,
            key: this.apiKey,
        });
        const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?${params}`);
        if (!response.ok) {
            return [];
        }
        const data = await response.json();
        return data.items.map((item) => ({
            id: item.id,
            title: item.snippet.title,
            description: item.snippet.description,
            channelId: item.snippet.channelId,
            channelTitle: item.snippet.channelTitle,
            publishedAt: item.snippet.publishedAt,
            viewCount: parseInt(item.statistics?.viewCount || '0'),
        }));
    }
    /**
     * Fallback: Scrape search results without API
     */
    async scrapeSearchResults(query, maxResults) {
        // This would use puppeteer to scrape YouTube search results
        // For now, return empty - requires API key for best results
        console.warn('YouTube scraping without API not implemented yet');
        return [];
    }
    /**
     * Extract promo codes from video title and description
     */
    async extractCodesFromVideo(video) {
        const codes = [];
        const textToSearch = `${video.title}\n${video.description}`;
        // Use our code extractor
        const extracted = (0, codeExtractor_1.extractCodes)(textToSearch);
        for (const match of extracted) {
            // Try to identify the merchant
            const merchant = this.identifyMerchant(textToSearch, match.code);
            codes.push({
                code: match.code,
                merchant: merchant || undefined,
                discount: match.discount || undefined,
                source: 'YOUTUBE',
                sourceUrl: `https://youtube.com/watch?v=${video.id}`,
                sourceInfluencer: `@${video.channelTitle}`,
                confidence: this.calculateConfidence(match, video),
            });
        }
        // Also check for specific patterns
        for (const pattern of PROMO_PATTERNS) {
            const matches = textToSearch.matchAll(pattern);
            for (const match of matches) {
                const code = match[1] || match[2];
                if (code && !codes.find(c => c.code.toUpperCase() === code.toUpperCase())) {
                    const merchant = this.identifyMerchant(textToSearch, code);
                    codes.push({
                        code: code.toUpperCase(),
                        merchant: merchant || undefined,
                        source: 'YOUTUBE',
                        sourceUrl: `https://youtube.com/watch?v=${video.id}`,
                        sourceInfluencer: `@${video.channelTitle}`,
                        confidence: 0.7,
                    });
                }
            }
        }
        return codes;
    }
    /**
     * Try to identify which merchant a code belongs to
     */
    identifyMerchant(text, code) {
        const lowerText = text.toLowerCase();
        const lowerCode = code.toLowerCase();
        // Check if code contains brand name
        for (const brand of KNOWN_BRANDS) {
            if (lowerCode.includes(brand.slice(0, 4))) {
                return brand;
            }
        }
        // Check if brand is mentioned near the code
        const codeIndex = lowerText.indexOf(lowerCode);
        if (codeIndex > -1) {
            const context = lowerText.slice(Math.max(0, codeIndex - 100), Math.min(lowerText.length, codeIndex + 100));
            for (const brand of KNOWN_BRANDS) {
                if (context.includes(brand)) {
                    return brand;
                }
            }
        }
        // Check entire text for brand mentions
        for (const brand of KNOWN_BRANDS) {
            if (lowerText.includes(brand)) {
                return brand;
            }
        }
        return null;
    }
    /**
     * Calculate confidence score for a code
     */
    calculateConfidence(match, video) {
        let confidence = 0.5;
        // Higher confidence if discount amount is mentioned
        if (match.discount) {
            confidence += 0.2;
        }
        // Higher confidence for recent videos
        const videoAge = Date.now() - new Date(video.publishedAt).getTime();
        const daysSincePublish = videoAge / (1000 * 60 * 60 * 24);
        if (daysSincePublish < 7) {
            confidence += 0.2;
        }
        else if (daysSincePublish < 30) {
            confidence += 0.1;
        }
        // Higher confidence for popular videos
        if (video.viewCount && video.viewCount > 100000) {
            confidence += 0.1;
        }
        return Math.min(confidence, 1);
    }
}
exports.YouTubeScraper = YouTubeScraper;
exports.default = YouTubeScraper;
//# sourceMappingURL=youtube.js.map
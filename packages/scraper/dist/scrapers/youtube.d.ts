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
import type { ScrapingConfig } from '@prisma/client';
interface DiscoveredCode {
    code: string;
    merchant?: string;
    discount?: string;
    source: string;
    sourceUrl: string;
    sourceInfluencer?: string;
    confidence: number;
}
export declare class YouTubeScraper {
    private apiKey;
    constructor();
    scrape(config: ScrapingConfig): Promise<DiscoveredCode[]>;
    /**
     * Search YouTube for videos matching query
     */
    private searchVideos;
    /**
     * Get videos from a specific channel
     */
    private getChannelVideos;
    /**
     * Get details for a single video
     */
    private getVideoDetails;
    /**
     * Get details for multiple videos
     */
    private getMultipleVideoDetails;
    /**
     * Fallback: Scrape search results without API
     */
    private scrapeSearchResults;
    /**
     * Extract promo codes from video title and description
     */
    private extractCodesFromVideo;
    /**
     * Try to identify which merchant a code belongs to
     */
    private identifyMerchant;
    /**
     * Calculate confidence score for a code
     */
    private calculateConfidence;
}
export default YouTubeScraper;
//# sourceMappingURL=youtube.d.ts.map
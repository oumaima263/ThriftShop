/**
 * Instagram Scraper
 *
 * Extracts promo codes from:
 * - Post captions
 * - Story mentions
 * - Profile bios
 * - Hashtag feeds
 * - Reels descriptions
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
export declare class InstagramScraper {
    private browser;
    scrape(config: ScrapingConfig): Promise<DiscoveredCode[]>;
    /**
     * Scrape posts from a hashtag
     */
    private scrapeHashtag;
    /**
     * Scrape posts from a profile
     */
    private scrapeProfile;
    /**
     * Extract codes from post
     */
    private extractCodesFromPost;
    /**
     * Calculate confidence
     */
    private calculateConfidence;
    cleanup(): Promise<void>;
}
export default InstagramScraper;
//# sourceMappingURL=instagram.d.ts.map
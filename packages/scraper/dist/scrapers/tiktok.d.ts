/**
 * TikTok Scraper
 *
 * Extracts promo codes from:
 * - Video descriptions/captions
 * - Video comments (pinned)
 * - Profile bios
 * - Hashtag searches
 *
 * Uses web scraping + unofficial APIs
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
export declare class TikTokScraper {
    private browser;
    scrape(config: ScrapingConfig): Promise<DiscoveredCode[]>;
    /**
     * Scrape videos from a hashtag page
     */
    private scrapeHashtag;
    /**
     * Fallback: Scrape hashtag with browser
     */
    private scrapeHashtagWithBrowser;
    /**
     * Scrape videos from a profile
     */
    private scrapeProfile;
    /**
     * Extract promo codes from video
     */
    private extractCodesFromVideo;
    /**
     * Calculate confidence score
     */
    private calculateConfidence;
    cleanup(): Promise<void>;
}
export default TikTokScraper;
//# sourceMappingURL=tiktok.d.ts.map
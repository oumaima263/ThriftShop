/**
 * Website Scraper
 *
 * Discovers promo codes from:
 * - Coupon aggregator sites (RetailMeNot, Groupon, etc.)
 * - Brand websites (official promo pages)
 * - Brand blogs (announcement posts)
 * - Forums and communities (Reddit, etc.)
 */
export declare class WebsiteScraper {
    scrape(config: any): Promise<any[]>;
    /**
     * Scrape a coupon aggregator site
     */
    scrapeCouponSite(config: any): Promise<any[]>;
    /**
     * Scrape a brand's official website for promo codes
     */
    scrapeBrandSite(config: any): Promise<any[]>;
    /**
     * Scrape a brand blog for promo code announcements
     */
    scrapeBlog(config: any): Promise<any[]>;
    /**
     * Scrape forum/community for user-shared codes
     */
    scrapeForum(config: any): Promise<any[]>;
    /**
     * Generic scraping for any website
     */
    scrapeGeneric(config: any): Promise<any[]>;
    private fetchPage;
    private parseDiscount;
    private parseExpiry;
}
//# sourceMappingURL=websites.d.ts.map
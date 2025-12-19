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
export declare class EmailScraper {
    scrape(config: any): Promise<any[]>;
    /**
     * Process a single email for promo codes
     */
    private processEmail;
    /**
     * Fetch emails from inbox (placeholder - implement with actual email service)
     */
    private fetchEmails;
    private parseDiscount;
    private inferMerchant;
    private parseExpiry;
    private isExclusive;
}
//# sourceMappingURL=email.d.ts.map
/**
 * TikTok Scraper
 * 
 * Discovers promo codes from:
 * - Video captions
 * - Video comments
 * - Creator bios
 * - Hashtag searches
 * 
 * Note: TikTok has strict anti-scraping measures.
 * Consider using official TikTok API for business or third-party services.
 */

import { extractCodes, normalizeCode } from '../utils/codeExtractor';

// TikTok-specific code patterns
const TIKTOK_CODE_PATTERNS = [
  // Common TikTok format: "code: X" or "use code X"
  /(?:code|coupon|promo)[\s:]+([A-Z0-9]{3,20})/gi,
  // "X for Y% off"
  /([A-Z0-9]{3,20})\s+(?:for|gets?\s+you)\s+\d+%/gi,
  // Bio link codes
  /(?:link.*bio|bio.*link).*([A-Z0-9]{3,20})/gi,
  // "Save with code X"
  /save\s+(?:with\s+)?(?:code\s+)?([A-Z0-9]{3,20})/gi,
];

export class TikTokScraper {
  async scrape(config: any): Promise<any[]> {
    const discoveredCodes: any[] = [];

    try {
      switch (config.type) {
        case 'TIKTOK_PROFILE':
          return this.scrapeProfile(config.url);
        case 'TIKTOK_HASHTAG':
          return this.scrapeHashtag(config.patterns?.hashtag || 'promocode');
        default:
          return [];
      }
    } catch (error) {
      console.error('TikTok scraper error:', error);
      return [];
    }
  }

  /**
   * Scrape a TikTok profile for promo codes
   */
  async scrapeProfile(profileUrl: string): Promise<any[]> {
    const codes: any[] = [];
    
    const username = this.extractUsername(profileUrl);
    if (!username) return codes;

    try {
      // Get profile info and recent videos
      const profile = await this.getProfile(username);
      if (!profile) return codes;

      // Check bio for codes
      if (profile.bio) {
        const bioCodes = extractCodes(profile.bio, TIKTOK_CODE_PATTERNS);
        for (const code of bioCodes) {
          codes.push({
            code: normalizeCode(code),
            source: 'TIKTOK',
            sourceUrl: profileUrl,
            sourceInfluencer: `@${username}`,
            sourceContext: 'tiktok_bio',
            rawText: profile.bio,
          });
        }
      }

      // Check recent videos
      for (const video of profile.videos || []) {
        const videoCodes = await this.scrapeVideo(video);
        codes.push(...videoCodes);
      }

    } catch (error) {
      console.error(`Error scraping TikTok profile ${username}:`, error);
    }

    return codes;
  }

  /**
   * Scrape videos by hashtag
   */
  async scrapeHashtag(hashtag: string): Promise<any[]> {
    const codes: any[] = [];
    
    // Common promo code related hashtags
    const relatedHashtags = [
      hashtag,
      'promocode',
      'discountcode',
      'couponcode',
      'savemoney',
      'affiliate',
      'sponsored',
    ];

    for (const tag of relatedHashtags) {
      try {
        const videos = await this.getHashtagVideos(tag, 20);
        
        for (const video of videos) {
          const videoCodes = await this.scrapeVideo(video);
          codes.push(...videoCodes);
        }
      } catch (error) {
        console.error(`Error scraping hashtag ${tag}:`, error);
      }
    }

    return codes;
  }

  /**
   * Extract codes from a single TikTok video
   */
  private async scrapeVideo(video: any): Promise<any[]> {
    const codes: any[] = [];

    if (!video.caption) return codes;

    const captionCodes = extractCodes(video.caption, TIKTOK_CODE_PATTERNS);

    for (const code of captionCodes) {
      const discount = this.extractDiscount(video.caption);
      const merchant = this.inferMerchant(video.caption);

      codes.push({
        code: normalizeCode(code),
        source: 'TIKTOK',
        sourceUrl: video.url,
        sourceInfluencer: video.author ? `@${video.author}` : undefined,
        sourceContext: 'tiktok_video',
        discountType: discount.type,
        discountValue: discount.value,
        merchantHint: merchant,
        rawText: video.caption.substring(0, 500),
      });
    }

    return codes;
  }

  // Helper methods

  private extractUsername(url: string): string | null {
    const pattern = /tiktok\.com\/@([a-zA-Z0-9_.]+)/;
    const match = url.match(pattern);
    return match ? match[1] : null;
  }

  private extractDiscount(text: string): { type: string; value: number } {
    const patterns = [
      /(\d+)%\s*off/i,
      /save\s*(\d+)%/i,
      /(\d+)\s*percent/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return { type: 'PERCENTAGE', value: parseInt(match[1]) };
      }
    }

    return { type: 'PERCENTAGE', value: 0 };
  }

  private inferMerchant(caption: string): string | null {
    // Look for @mentions or #brand tags
    const mentionMatch = caption.match(/@([A-Za-z0-9_]+)/);
    if (mentionMatch) return mentionMatch[1];

    const brandMatch = caption.match(/#([A-Za-z0-9]+)(?:code|promo|discount)/i);
    if (brandMatch) return brandMatch[1];

    return null;
  }

  // API methods (would use TikTok API or scraping service in production)

  private async getProfile(username: string): Promise<any> {
    // In production, use TikTok API or scraping service
    return null;
  }

  private async getHashtagVideos(hashtag: string, limit: number): Promise<any[]> {
    // In production, use TikTok API or scraping service
    return [];
  }
}




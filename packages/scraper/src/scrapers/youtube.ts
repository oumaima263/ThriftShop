/**
 * YouTube Scraper
 * 
 * Discovers promo codes from:
 * - Video descriptions
 * - Video transcripts (spoken codes)
 * - Pinned comments
 * - Channel about pages
 * 
 * Targets:
 * - Influencer sponsored content
 * - Brand channel videos
 * - Review videos with affiliate codes
 */

import { prisma } from '@dealdrop/database';
import { extractCodes, normalizeCode } from '../utils/codeExtractor';

// Common patterns for promo codes in YouTube content
const CODE_PATTERNS = [
  // "Use code X for Y% off"
  /(?:use\s+)?(?:code|coupon|promo)[\s:]+["']?([A-Z0-9]{3,20})["']?\s+(?:for|to\s+get)/gi,
  // "X% off with code Y"
  /(\d+%?\s+off)\s+(?:with|using)\s+(?:code|coupon)[\s:]+["']?([A-Z0-9]{3,20})["']?/gi,
  // "Code: X"
  /(?:promo\s+)?code[\s:]+["']?([A-Z0-9]{3,20})["']?/gi,
  // "Link in description" followed by code
  /(?:link.*description|description.*link).*(?:code|coupon)[\s:]+["']?([A-Z0-9]{3,20})["']?/gi,
];

// Discount patterns
const DISCOUNT_PATTERNS = [
  /(\d+)%\s*off/i,
  /(\d+)\s*percent\s*off/i,
  /save\s*(\d+)%/i,
  /(\d+)%\s*discount/i,
  /\$(\d+)\s*off/i,
  /€(\d+)\s*off/i,
  /£(\d+)\s*off/i,
];

export class YouTubeScraper {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.YOUTUBE_API_KEY || '';
  }

  async scrape(config: any): Promise<any[]> {
    const discoveredCodes: any[] = [];

    try {
      switch (config.type) {
        case 'YOUTUBE_CHANNEL':
          return this.scrapeChannel(config.url);
        case 'YOUTUBE_VIDEO':
          return this.scrapeVideo(config.url);
        case 'YOUTUBE_SEARCH':
          return this.scrapeSearch(config.patterns?.query || 'promo code');
        default:
          return [];
      }
    } catch (error) {
      console.error('YouTube scraper error:', error);
      return [];
    }
  }

  /**
   * Scrape a YouTube channel for promo codes
   */
  async scrapeChannel(channelUrl: string): Promise<any[]> {
    const codes: any[] = [];
    
    // Extract channel ID from URL
    const channelId = this.extractChannelId(channelUrl);
    if (!channelId) return codes;

    // Get recent videos from channel
    const videos = await this.getChannelVideos(channelId, 20);

    for (const video of videos) {
      const videoCodes = await this.scrapeVideo(video.id);
      codes.push(...videoCodes);
    }

    return codes;
  }

  /**
   * Scrape a specific YouTube video
   */
  async scrapeVideo(videoUrl: string): Promise<any[]> {
    const codes: any[] = [];
    
    const videoId = this.extractVideoId(videoUrl);
    if (!videoId) return codes;

    try {
      // Get video details
      const videoDetails = await this.getVideoDetails(videoId);
      if (!videoDetails) return codes;

      const { title, description, channelTitle } = videoDetails;

      // Extract codes from description
      const descriptionCodes = extractCodes(description, CODE_PATTERNS);
      
      for (const code of descriptionCodes) {
        const discount = this.extractDiscount(description, code);
        const merchant = this.inferMerchant(description, title);

        codes.push({
          code: normalizeCode(code),
          source: 'YOUTUBE',
          sourceUrl: `https://youtube.com/watch?v=${videoId}`,
          sourceInfluencer: channelTitle,
          sourceContext: 'youtube_description',
          discountType: discount.type,
          discountValue: discount.value,
          merchantHint: merchant,
          rawText: description.substring(0, 500),
        });
      }

      // Try to get transcript for spoken codes
      try {
        const transcript = await this.getTranscript(videoId);
        if (transcript) {
          const transcriptCodes = extractCodes(transcript, CODE_PATTERNS);
          
          for (const code of transcriptCodes) {
            // Skip if already found in description
            if (codes.some(c => c.code === normalizeCode(code))) continue;

            const discount = this.extractDiscount(transcript, code);

            codes.push({
              code: normalizeCode(code),
              source: 'YOUTUBE',
              sourceUrl: `https://youtube.com/watch?v=${videoId}`,
              sourceInfluencer: channelTitle,
              sourceContext: 'youtube_transcript',
              discountType: discount.type,
              discountValue: discount.value,
              rawText: transcript.substring(0, 500),
            });
          }
        }
      } catch (e) {
        // Transcript not available
      }

    } catch (error) {
      console.error(`Error scraping video ${videoId}:`, error);
    }

    return codes;
  }

  /**
   * Search YouTube for promo code content
   */
  async scrapeSearch(query: string): Promise<any[]> {
    const codes: any[] = [];
    
    // Search for recent videos with promo codes
    const searchQueries = [
      `${query} promo code`,
      `${query} discount code`,
      `${query} coupon code`,
      `${query} sponsored`,
    ];

    for (const q of searchQueries) {
      const videos = await this.searchVideos(q, 10);
      
      for (const video of videos) {
        const videoCodes = await this.scrapeVideo(video.id);
        codes.push(...videoCodes);
      }
    }

    return codes;
  }

  // Helper methods

  private extractVideoId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    return null;
  }

  private extractChannelId(url: string): string | null {
    const patterns = [
      /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/@([a-zA-Z0-9_-]+)/,
      /youtube\.com\/c\/([a-zA-Z0-9_-]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }

    return null;
  }

  private extractDiscount(text: string, nearCode: string): { type: string; value: number } {
    // Look for discount near the code
    const codeIndex = text.toLowerCase().indexOf(nearCode.toLowerCase());
    const searchArea = text.substring(
      Math.max(0, codeIndex - 100),
      Math.min(text.length, codeIndex + 100)
    );

    for (const pattern of DISCOUNT_PATTERNS) {
      const match = searchArea.match(pattern);
      if (match) {
        const value = parseInt(match[1]);
        const type = pattern.source.includes('%') ? 'PERCENTAGE' : 'FIXED_AMOUNT';
        return { type, value };
      }
    }

    return { type: 'PERCENTAGE', value: 0 };
  }

  private inferMerchant(description: string, title: string): string | null {
    // Common patterns for merchant mentions
    const merchantPatterns = [
      /(?:sponsor(?:ed)?|partner(?:ship)?|collab(?:oration)?)\s+(?:by|with)\s+([A-Z][a-zA-Z0-9]+)/i,
      /(?:thanks?\s+to)\s+([A-Z][a-zA-Z0-9]+)\s+for/i,
      /([A-Z][a-zA-Z0-9]+)\.com/i,
    ];

    const fullText = `${title} ${description}`;

    for (const pattern of merchantPatterns) {
      const match = fullText.match(pattern);
      if (match) return match[1];
    }

    return null;
  }

  // API methods (these would use YouTube Data API in production)

  private async getVideoDetails(videoId: string): Promise<any> {
    // In production, use YouTube Data API
    // For now, return mock structure
    return {
      title: 'Video Title',
      description: 'Video description with code TEST20 for 20% off',
      channelTitle: 'Channel Name',
    };
  }

  private async getChannelVideos(channelId: string, limit: number): Promise<any[]> {
    // In production, use YouTube Data API
    return [];
  }

  private async searchVideos(query: string, limit: number): Promise<any[]> {
    // In production, use YouTube Data API
    return [];
  }

  private async getTranscript(videoId: string): Promise<string | null> {
    // In production, use youtube-transcript package
    return null;
  }
}




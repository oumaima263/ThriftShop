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
import { extractCodes, CodeMatch } from '../utils/codeExtractor';
import type { Browser } from 'puppeteer';
import puppeteer from 'puppeteer';

// TikTok-specific promo patterns
const TIKTOK_PROMO_PATTERNS = [
  // Link in bio patterns
  /(?:lien|link)\s*(?:en|in)\s*(?:bio|description)/gi,
  /code\s*[:\-]?\s*["']?([A-Z0-9]{3,20})["']?/gi,
  /(?:use|utilisez?)\s+(?:my\s+)?code\s+["']?([A-Z0-9]{3,20})["']?/gi,
  /(\d+%?\s*(?:off|de reduction))\s+["']?([A-Z0-9]{3,20})["']?/gi,
  /#(?:ad|pub|sp|sponsored)\s+.*code\s+["']?([A-Z0-9]{3,20})["']?/gi,
];

interface TikTokVideo {
  id: string;
  description: string;
  authorName: string;
  authorId: string;
  createTime: number;
  playCount?: number;
  hashtags: string[];
}

interface DiscoveredCode {
  code: string;
  merchant?: string;
  discount?: string;
  source: string;
  sourceUrl: string;
  sourceInfluencer?: string;
  confidence: number;
}

export class TikTokScraper {
  private browser: Browser | null = null;

  async scrape(config: ScrapingConfig): Promise<DiscoveredCode[]> {
    const selectors = (config.selectors as any) || {};
    const patterns = (config.patterns as any) || {};
    const codes: DiscoveredCode[] = [];

    try {
      switch (config.type) {
        case 'TIKTOK_HASHTAG':
          const hashtagVideos = await this.scrapeHashtag(
            selectors.hashtag || config.url || '',
            selectors.maxVideos || 20
          );
          for (const video of hashtagVideos) {
            const extracted = this.extractCodesFromVideo(video);
            codes.push(...extracted);
          }
          break;

        case 'TIKTOK_PROFILE':
          const profileVideos = await this.scrapeProfile(
            config.url || '',
            selectors.maxVideos || 10
          );
          for (const video of profileVideos) {
            const extracted = this.extractCodesFromVideo(video);
            codes.push(...extracted);
          }
          break;
      }

      console.log(`🎵 TikTok: Found ${codes.length} codes from ${config.name}`);
    } catch (error) {
      console.error(`TikTok scraper error for ${config.name}:`, error);
    }

    return codes;
  }

  /**
   * Scrape videos from a hashtag page
   */
  private async scrapeHashtag(hashtag: string, maxVideos: number): Promise<TikTokVideo[]> {
    const videos: TikTokVideo[] = [];
    
    try {
      // Use unofficial TikTok API endpoint
      const response = await fetch(
        `https://www.tiktok.com/api/challenge/item_list/?challengeName=${hashtag}&count=${maxVideos}`,
        {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        }
      );

      if (response.ok) {
        const data = await response.json() as any;
        if (data.itemList) {
          for (const item of (data.itemList as any[])) {
            videos.push({
              id: item.id,
              description: item.desc || '',
              authorName: item.author?.nickname || '',
              authorId: item.author?.uniqueId || '',
              createTime: item.createTime,
              playCount: item.stats?.playCount,
              hashtags: (item.textExtra || [])
                .filter((t: any) => t.hashtagName)
                .map((t: any) => t.hashtagName),
            });
          }
        }
      }
    } catch (error) {
      console.error(`Error scraping TikTok hashtag ${hashtag}:`, error);
      // Fallback to browser scraping
      return this.scrapeHashtagWithBrowser(hashtag, maxVideos);
    }

    return videos;
  }

  /**
   * Fallback: Scrape hashtag with browser
   */
  private async scrapeHashtagWithBrowser(hashtag: string, maxVideos: number): Promise<TikTokVideo[]> {
    const videos: TikTokVideo[] = [];

    try {
      if (!this.browser) {
        this.browser = await puppeteer.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
      }

      const page = await this.browser.newPage();
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      );

      await page.goto(`https://www.tiktok.com/tag/${hashtag}`, {
        waitUntil: 'networkidle2',
        timeout: 30000,
      });

      // Wait for videos to load
      await page.waitForSelector('[data-e2e="challenge-item"]', { timeout: 10000 });

      // Extract video data
      const videoData = await page.evaluate(() => {
        const items = document.querySelectorAll('[data-e2e="challenge-item"]');
        return Array.from(items).slice(0, 20).map(item => {
          const link = item.querySelector('a');
          const desc = item.querySelector('[data-e2e="video-desc"]');
          return {
            id: link?.href?.split('/').pop() || '',
            description: desc?.textContent || '',
          };
        });
      });

      for (const video of videoData) {
        if (video.id) {
          videos.push({
            id: video.id,
            description: video.description,
            authorName: '',
            authorId: '',
            createTime: Date.now() / 1000,
            hashtags: [hashtag],
          });
        }
      }

      await page.close();
    } catch (error) {
      console.error('Browser scraping failed:', error);
    }

    return videos.slice(0, maxVideos);
  }

  /**
   * Scrape videos from a profile
   */
  private async scrapeProfile(username: string, maxVideos: number): Promise<TikTokVideo[]> {
    const videos: TikTokVideo[] = [];

    try {
      // Try unofficial API first
      const response = await fetch(
        `https://www.tiktok.com/api/user/item_list/?uniqueId=${username}&count=${maxVideos}`,
        {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        }
      );

      if (response.ok) {
        const data = await response.json() as any;
        if (data.itemList) {
          for (const item of (data.itemList as any[])) {
            videos.push({
              id: item.id,
              description: item.desc || '',
              authorName: item.author?.nickname || username,
              authorId: username,
              createTime: item.createTime,
              playCount: item.stats?.playCount,
              hashtags: (item.textExtra || [])
                .filter((t: any) => t.hashtagName)
                .map((t: any) => t.hashtagName),
            });
          }
        }
      }
    } catch (error) {
      console.error(`Error scraping TikTok profile ${username}:`, error);
    }

    return videos;
  }

  /**
   * Extract promo codes from video
   */
  private extractCodesFromVideo(video: TikTokVideo): DiscoveredCode[] {
    const codes: DiscoveredCode[] = [];
    const textToSearch = video.description;

    // Use generic code extractor
    const extracted = extractCodes(textToSearch);
    
    for (const match of extracted) {
      codes.push({
        code: match.code,
        merchant: match.merchant || undefined,
        discount: match.discount || undefined,
        source: 'TIKTOK',
        sourceUrl: `https://tiktok.com/@${video.authorId}/video/${video.id}`,
        sourceInfluencer: `@${video.authorName || video.authorId}`,
        confidence: this.calculateConfidence(match, video),
      });
    }

    // Check TikTok-specific patterns
    for (const pattern of TIKTOK_PROMO_PATTERNS) {
      const matches = textToSearch.matchAll(pattern);
      for (const match of matches) {
        const code = match[1] || match[2];
        if (code && code.length >= 3 && !codes.find(c => c.code.toUpperCase() === code.toUpperCase())) {
          codes.push({
            code: code.toUpperCase(),
            source: 'TIKTOK',
            sourceUrl: `https://tiktok.com/@${video.authorId}/video/${video.id}`,
            sourceInfluencer: `@${video.authorName || video.authorId}`,
            confidence: 0.6,
          });
        }
      }
    }

    return codes;
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(match: CodeMatch, video: TikTokVideo): number {
    let confidence = 0.5;

    // Higher if discount mentioned
    if (match.discount) {
      confidence += 0.2;
    }

    // Higher for recent videos
    const videoAge = Date.now() / 1000 - video.createTime;
    const daysSincePublish = videoAge / (60 * 60 * 24);
    if (daysSincePublish < 3) {
      confidence += 0.2;
    } else if (daysSincePublish < 7) {
      confidence += 0.1;
    }

    // Higher for popular videos
    if (video.playCount && video.playCount > 100000) {
      confidence += 0.1;
    }

    // Sponsored content is more reliable
    if (video.hashtags.some(h => ['ad', 'pub', 'sponsored', 'sp'].includes(h.toLowerCase()))) {
      confidence += 0.15;
    }

    return Math.min(confidence, 1);
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

export default TikTokScraper;

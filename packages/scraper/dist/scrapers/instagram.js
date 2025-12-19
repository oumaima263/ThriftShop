"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstagramScraper = void 0;
const codeExtractor_1 = require("../utils/codeExtractor");
const puppeteer_1 = __importDefault(require("puppeteer"));
class InstagramScraper {
    browser = null;
    async scrape(config) {
        const selectors = config.selectors || {};
        const patterns = config.patterns || {};
        const codes = [];
        try {
            switch (config.type) {
                case 'INSTAGRAM_HASHTAG':
                    const hashtag = selectors.hashtag || patterns.hashtag || config.url?.split('/').pop()?.replace('#', '') || '';
                    const hashtagPosts = await this.scrapeHashtag(hashtag, selectors.maxPosts || 15);
                    for (const post of hashtagPosts) {
                        const extracted = this.extractCodesFromPost(post);
                        codes.push(...extracted);
                    }
                    break;
                case 'INSTAGRAM_PROFILE':
                    const profileUrl = config.url || '';
                    const profilePosts = await this.scrapeProfile(profileUrl, selectors.maxPosts || 10);
                    for (const post of profilePosts) {
                        const extracted = this.extractCodesFromPost(post);
                        codes.push(...extracted);
                    }
                    break;
            }
            console.log(`📸 Instagram: Found ${codes.length} codes from ${config.name}`);
        }
        catch (error) {
            console.error(`Instagram scraper error for ${config.name}:`, error);
        }
        return codes;
    }
    /**
     * Scrape posts from a hashtag
     */
    async scrapeHashtag(hashtag, maxPosts) {
        const posts = [];
        try {
            if (!this.browser) {
                this.browser = await puppeteer_1.default.launch({
                    headless: true,
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                });
            }
            const page = await this.browser.newPage();
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
            // Go to hashtag page
            await page.goto(`https://www.instagram.com/explore/tags/${hashtag}/`, {
                waitUntil: 'networkidle2',
                timeout: 30000,
            });
            // Wait for posts to load
            await page.waitForSelector('article', { timeout: 10000 }).catch(() => { });
            // Get post links
            const postLinks = await page.evaluate(() => {
                const links = document.querySelectorAll('a[href*="/p/"]');
                return Array.from(links)
                    .slice(0, 20)
                    .map(a => a.href)
                    .filter((href, index, self) => self.indexOf(href) === index);
            });
            // Visit each post to get caption
            for (const link of postLinks.slice(0, maxPosts)) {
                try {
                    await page.goto(link, { waitUntil: 'networkidle2', timeout: 15000 });
                    const postData = await page.evaluate(() => {
                        const captionEl = document.querySelector('div[class*="Caption"]') ||
                            document.querySelector('span[class*="caption"]') ||
                            document.querySelector('h1');
                        const usernameEl = document.querySelector('a[href*="instagram.com/"][title]') ||
                            document.querySelector('header a');
                        return {
                            caption: captionEl?.textContent || '',
                            username: usernameEl?.textContent || '',
                        };
                    });
                    if (postData.caption) {
                        const postId = link.split('/p/')[1]?.split('/')[0] || '';
                        const hashtags = (postData.caption.match(/#\w+/g) || []).map((h) => h.slice(1));
                        posts.push({
                            id: postId,
                            caption: postData.caption,
                            authorUsername: postData.username,
                            authorName: postData.username,
                            timestamp: Date.now(),
                            isSponsored: /(?:#ad|#pub|#sponsored|#sp|partenariat|partnership)/i.test(postData.caption),
                            hashtags,
                        });
                    }
                }
                catch (e) {
                    // Continue with next post
                }
            }
            await page.close();
        }
        catch (error) {
            console.error(`Error scraping Instagram hashtag ${hashtag}:`, error);
        }
        return posts;
    }
    /**
     * Scrape posts from a profile
     */
    async scrapeProfile(username, maxPosts) {
        const posts = [];
        try {
            if (!this.browser) {
                this.browser = await puppeteer_1.default.launch({
                    headless: true,
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                });
            }
            const page = await this.browser.newPage();
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
            await page.goto(`https://www.instagram.com/${username}/`, {
                waitUntil: 'networkidle2',
                timeout: 30000,
            });
            // Get profile bio for codes
            const bio = await page.evaluate(() => {
                const bioEl = document.querySelector('div[class*="biography"]') ||
                    document.querySelector('span[class*="bio"]');
                return bioEl?.textContent || '';
            });
            if (bio) {
                const bioCodes = (0, codeExtractor_1.extractCodes)(bio);
                for (const code of bioCodes) {
                    posts.push({
                        id: 'bio',
                        caption: bio,
                        authorUsername: username,
                        authorName: username,
                        timestamp: Date.now(),
                        isSponsored: false,
                        hashtags: [],
                    });
                }
            }
            // Get post links
            const postLinks = await page.evaluate(() => {
                const links = document.querySelectorAll('a[href*="/p/"]');
                return Array.from(links)
                    .slice(0, 15)
                    .map(a => a.href);
            });
            // Visit each post
            for (const link of postLinks.slice(0, maxPosts)) {
                try {
                    await page.goto(link, { waitUntil: 'networkidle2', timeout: 15000 });
                    const postData = await page.evaluate(() => {
                        const captionEl = document.querySelector('div[class*="Caption"]') ||
                            document.querySelector('h1');
                        return { caption: captionEl?.textContent || '' };
                    });
                    if (postData.caption) {
                        const postId = link.split('/p/')[1]?.split('/')[0] || '';
                        posts.push({
                            id: postId,
                            caption: postData.caption,
                            authorUsername: username,
                            authorName: username,
                            timestamp: Date.now(),
                            isSponsored: /(?:#ad|#pub|#sponsored)/i.test(postData.caption),
                            hashtags: (postData.caption.match(/#\w+/g) || []).map(h => h.slice(1)),
                        });
                    }
                }
                catch (e) {
                    // Continue
                }
            }
            await page.close();
        }
        catch (error) {
            console.error(`Error scraping Instagram profile ${username}:`, error);
        }
        return posts;
    }
    /**
     * Extract codes from post
     */
    extractCodesFromPost(post) {
        const codes = [];
        const extracted = (0, codeExtractor_1.extractCodes)(post.caption);
        for (const match of extracted) {
            codes.push({
                code: match.code,
                merchant: match.merchant,
                discount: match.discount,
                source: 'INSTAGRAM',
                sourceUrl: `https://instagram.com/p/${post.id}`,
                sourceInfluencer: `@${post.authorUsername}`,
                confidence: this.calculateConfidence(match, post),
            });
        }
        return codes;
    }
    /**
     * Calculate confidence
     */
    calculateConfidence(match, post) {
        let confidence = match.confidence;
        // Sponsored posts are more likely to have valid codes
        if (post.isSponsored) {
            confidence += 0.2;
        }
        // Popular posts
        if (post.likeCount && post.likeCount > 10000) {
            confidence += 0.1;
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
exports.InstagramScraper = InstagramScraper;
exports.default = InstagramScraper;
//# sourceMappingURL=instagram.js.map
/**
 * Script to fix common TypeScript errors in scraper package
 */

const fs = require('fs');
const path = require('path');

const scraperDir = path.join(__dirname, '..', 'packages', 'scraper', 'src', 'scrapers');

const files = [
  'tiktok.ts',
  'youtube.ts',
  'instagram.ts',
];

files.forEach(file => {
  const filePath = path.join(scraperDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Fix: config.config -> config.selectors/config.patterns
  if (content.includes('config.config')) {
    content = content.replace(/const configData = config\.config as any;/g, 
      `const selectors = (config.selectors as any) || {};\n    const patterns = (config.patterns as any) || {};`);
    content = content.replace(/configData\./g, 'selectors.');
    modified = true;
  }

  // Fix: config.target -> config.url
  if (content.includes('config.target')) {
    content = content.replace(/config\.target/g, 'config.url || \'\'');
    modified = true;
  }

  // Fix: puppeteer.Browser -> Browser (with import)
  if (content.includes('puppeteer.Browser')) {
    if (!content.includes("import type { Browser } from 'puppeteer'")) {
      content = content.replace(/import.*puppeteer.*from.*puppeteer.*;/, 
        `import type { Browser } from 'puppeteer';\nimport puppeteer from 'puppeteer';`);
    }
    content = content.replace(/puppeteer\.Browser/g, 'Browser');
    modified = true;
  }

  // Fix: await response.json() -> await response.json() as any
  content = content.replace(/const data = await response\.json\(\);/g, 
    'const data = await response.json() as any;');
  
  // Fix: data.itemList -> (data.itemList as any[])
  content = content.replace(/for \(const item of data\.itemList\)/g, 
    'for (const item of (data.itemList as any[]))');

  if (modified || content.includes('as any')) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fixed ${file}`);
  }
});

console.log('✅ All scraper files fixed!');



















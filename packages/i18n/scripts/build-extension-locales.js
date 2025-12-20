/**
 * Build Extension Locales Script
 * 
 * Converts unified JSON translations to Chrome extension messages.json format.
 * Run: node scripts/build-extension-locales.js
 */

const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '..', 'locales');
const OUTPUT_DIR = path.join(__dirname, '..', '..', '..', 'apps', 'extension', 'src', '_locales');

const LANGUAGES = ['en', 'fr', 'de', 'es', 'it', 'pt', 'nl', 'pl', 'cs', 'ro', 'hu', 'el', 'sv', 'da', 'fi', 'no'];

/**
 * Convert nested JSON to Chrome extension messages.json format
 */
function toExtensionFormat(translations) {
  const result = {};
  
  function flatten(obj, prefix = '') {
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}_${key}` : key;
      
      if (typeof value === 'string') {
        // Convert {{param}} to $PARAM$
        const message = value.replace(/\{\{(\w+)\}\}/g, (_, p) => `$${p.toUpperCase()}$`);
        result[fullKey] = { message };
      } else if (typeof value === 'object' && value !== null) {
        flatten(value, fullKey);
      }
    }
  }
  
  flatten(translations);
  
  // Add required extension keys
  if (result.common_appName) {
    result.extName = { message: result.common_appName.message + ' - Auto Promo Codes' };
    result.extDescription = { 
      message: result.common_tagline?.message || 'Automatically find and apply the best promo codes.' 
    };
  }
  
  return result;
}

// Main
console.log('Building extension locales...\n');

for (const lang of LANGUAGES) {
  const inputFile = path.join(LOCALES_DIR, `${lang}.json`);
  const outputDir = path.join(OUTPUT_DIR, lang);
  const outputFile = path.join(outputDir, 'messages.json');
  
  if (!fs.existsSync(inputFile)) {
    console.log(`⚠️  Skipping ${lang} - no source file`);
    continue;
  }
  
  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // Read, convert, write
  const translations = JSON.parse(fs.readFileSync(inputFile, 'utf-8'));
  const extensionFormat = toExtensionFormat(translations);
  fs.writeFileSync(outputFile, JSON.stringify(extensionFormat, null, 2));
  
  console.log(`✅ ${lang} → ${path.relative(process.cwd(), outputFile)}`);
}

console.log('\nDone! Extension locales updated.');

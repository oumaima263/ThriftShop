#!/usr/bin/env node

/**
 * Script to add missing keys to extension locale files
 * Uses English as fallback for missing translations
 */

const fs = require('fs');
const path = require('path');

const localesDir = path.join(__dirname, '..', 'apps', 'extension', 'src', '_locales');
const baseLocale = 'en';
const baseFile = path.join(localesDir, baseLocale, 'messages.json');

const baseMessages = JSON.parse(fs.readFileSync(baseFile, 'utf-8'));
const baseKeys = Object.keys(baseMessages);

const localeDirs = fs
  .readdirSync(localesDir, { withFileTypes: true })
  .filter((dirent) => dirent.isDirectory() && dirent.name !== baseLocale)
  .map((dirent) => dirent.name);

let totalFixed = 0;

localeDirs.forEach((locale) => {
  const filePath = path.join(localesDir, locale, 'messages.json');
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️ Skipping ${locale} - no messages.json`);
    return;
  }

  const messages = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const localeKeys = Object.keys(messages);
  const missingKeys = baseKeys.filter((key) => !localeKeys.includes(key));

  if (missingKeys.length > 0) {
    console.log(`📝 ${locale}: Adding ${missingKeys.length} missing keys`);
    
    missingKeys.forEach((key) => {
      // Use English value as fallback
      messages[key] = baseMessages[key];
    });

    // Sort keys for consistency
    const sortedMessages = {};
    Object.keys(messages).sort().forEach((key) => {
      sortedMessages[key] = messages[key];
    });

    fs.writeFileSync(filePath, JSON.stringify(sortedMessages, null, 2) + '\n');
    totalFixed += missingKeys.length;
  } else {
    console.log(`✅ ${locale}: All keys present`);
  }
});

console.log(`\n🎉 Fixed ${totalFixed} missing keys across all locales`);

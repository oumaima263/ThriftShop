#!/usr/bin/env node

/**
 * Simple sanity check that every locale file in apps/extension/src/_locales
 * contains the same keys as the base (en) locale.
 */

const fs = require('fs');
const path = require('path');

const localesDir = path.join(__dirname, '..', 'apps', 'extension', 'src', '_locales');
const baseLocale = 'en';
const baseFile = path.join(localesDir, baseLocale, 'messages.json');

if (!fs.existsSync(baseFile)) {
  console.error(`❌ Base locale file not found: ${baseFile}`);
  process.exit(1);
}

const baseKeys = Object.keys(JSON.parse(fs.readFileSync(baseFile, 'utf-8')));
const issues = [];

const localeDirs = fs
  .readdirSync(localesDir, { withFileTypes: true })
  .filter((dirent) => dirent.isDirectory())
  .map((dirent) => dirent.name);

localeDirs.forEach((locale) => {
  const filePath = path.join(localesDir, locale, 'messages.json');
  if (!fs.existsSync(filePath)) {
    issues.push(`Locale "${locale}" is missing messages.json`);
    return;
  }

  let messages;
  try {
    messages = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (error) {
    issues.push(`Locale "${locale}" has invalid JSON: ${error.message}`);
    return;
  }

  const localeKeys = Object.keys(messages);
  const missingKeys = baseKeys.filter((key) => !localeKeys.includes(key));
  if (missingKeys.length > 0) {
    issues.push(
      `Locale "${locale}" is missing keys: ${missingKeys.join(', ')}`
    );
  }
});

if (issues.length > 0) {
  console.error('❌ i18n check failed:\n');
  issues.forEach((issue) => console.error(` • ${issue}`));
  console.error('\nAdd the missing keys before publishing.');
  process.exit(1);
}

console.log('✅ All extension locale files contain the expected keys.');

























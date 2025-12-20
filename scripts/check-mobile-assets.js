#!/usr/bin/env node

/**
 * QA helper: verifies that required mobile assets (Expo icons/splash) and Safari
 * extension icons exist before submitting to the stores.
 */

const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');
const mobileDir = path.join(projectRoot, 'apps', 'mobile');
const safariResources = path.join(
  mobileDir,
  'ios',
  'ThriftShopExtension',
  'Resources'
);

const errors = [];

// ---- Expo / React Native assets -------------------------------------------

const appJsonPath = path.join(mobileDir, 'app.json');
if (!fs.existsSync(appJsonPath)) {
  errors.push('Missing apps/mobile/app.json');
} else {
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8'));
  const expo = appJson.expo ?? {};

  const assetPaths = [
    expo.icon,
    expo.splash?.image,
    expo.android?.adaptiveIcon?.foregroundImage,
    expo.web?.favicon,
  ].filter(Boolean);

  if (assetPaths.length === 0) {
    errors.push('No Expo assets configured in apps/mobile/app.json');
  } else {
    assetPaths.forEach((relativePath) => {
      const normalized = relativePath.replace(/^\.\//, '');
      const fullPath = path.join(mobileDir, normalized);
      if (!fs.existsSync(fullPath)) {
        errors.push(`Missing Expo asset: apps/mobile/${normalized}`);
      }
    });
  }
}

// ---- Safari extension icons -----------------------------------------------

const manifestPath = path.join(safariResources, 'manifest.json');
if (!fs.existsSync(manifestPath)) {
  errors.push(
    'Missing Safari extension manifest: apps/mobile/ios/ThriftShopExtension/Resources/manifest.json'
  );
} else {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const iconEntries = manifest.icons ? Object.values(manifest.icons) : [];
  const actionIcons = manifest.action?.default_icon
    ? Object.values(manifest.action.default_icon)
    : [];
  const requiredIcons = [...new Set([...iconEntries, ...actionIcons])];

  if (requiredIcons.length === 0) {
    errors.push('Safari manifest has no icons configured.');
  } else {
    requiredIcons.forEach((relativePath) => {
      const fullPath = path.join(safariResources, relativePath);
      if (!fs.existsSync(fullPath)) {
        errors.push(
          `Missing Safari extension icon: ios/ThriftShopExtension/Resources/${relativePath}`
        );
      }
    });
  }
}

if (errors.length > 0) {
  console.error('❌ Mobile asset check failed:\n');
  errors.forEach((error) => console.error(` • ${error}`));
  console.error(
    '\nAdd the missing files before submitting to the App Store / Safari Gallery.'
  );
  process.exit(1);
}

console.log('✅ All required mobile assets are present.');

























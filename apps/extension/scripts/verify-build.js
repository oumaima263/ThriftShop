/**
 * Verify Build Script
 * 
 * Ensures all required files are present in the dist directory
 * before submitting to Chrome Web Store
 */

import { existsSync, readFileSync } from 'fs';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const distDir = join(resolve(__dirname, '..'), 'dist');

const REQUIRED_FILES = [
  'manifest.json',
  'background.js',
  'content.js',
  'content.css', // ⚠️ Critical: This file must exist!
  'popup.html',
  'popup.js',
  'popup.css',
  'options.html',
  'icon-16.png',
  'icon-32.png',
  'icon-48.png',
  'icon-128.png',
];

const REQUIRED_DIRS = [
  '_locales',
];

function verifyBuild() {
  console.log('🔍 Verifying extension build...\n');
  
  let hasErrors = false;
  const errors = [];
  const warnings = [];

  // Check required files
  console.log('📄 Checking required files:');
  for (const file of REQUIRED_FILES) {
    const filePath = join(distDir, file);
    if (existsSync(filePath)) {
      console.log(`  ✅ ${file}`);
    } else {
      console.log(`  ❌ ${file} - MISSING!`);
      errors.push(`Missing required file: ${file}`);
      hasErrors = true;
    }
  }

  // Check required directories
  console.log('\n📁 Checking required directories:');
  for (const dir of REQUIRED_DIRS) {
    const dirPath = join(distDir, dir);
    if (existsSync(dirPath)) {
      console.log(`  ✅ ${dir}/`);
    } else {
      console.log(`  ❌ ${dir}/ - MISSING!`);
      errors.push(`Missing required directory: ${dir}`);
      hasErrors = true;
    }
  }

  // Verify manifest.json references content.css
  console.log('\n🔍 Verifying manifest.json:');
  const manifestPath = join(distDir, 'manifest.json');
  if (existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
      
      // Check content_scripts
      if (manifest.content_scripts && manifest.content_scripts.length > 0) {
        const contentScript = manifest.content_scripts[0];
        if (contentScript.css && contentScript.css.includes('content.css')) {
          console.log('  ✅ content.css is referenced in manifest.json');
        } else {
          console.log('  ❌ content.css is NOT referenced in manifest.json!');
          errors.push('manifest.json does not reference content.css in content_scripts');
          hasErrors = true;
        }
      } else {
        console.log('  ⚠️  No content_scripts found in manifest.json');
        warnings.push('No content_scripts in manifest.json');
      }
    } catch (error) {
      console.log(`  ❌ Error reading manifest.json: ${error.message}`);
      errors.push(`Error parsing manifest.json: ${error.message}`);
      hasErrors = true;
    }
  }

  // Verify content.css exists and is not empty
  console.log('\n🎨 Verifying content.css:');
  const contentCssPath = join(distDir, 'content.css');
  if (existsSync(contentCssPath)) {
    const content = readFileSync(contentCssPath, 'utf-8');
    if (content.trim().length > 0) {
      console.log('  ✅ content.css exists and is not empty');
      console.log(`  📊 Size: ${content.length} bytes`);
    } else {
      console.log('  ⚠️  content.css exists but is empty');
      warnings.push('content.css is empty');
    }
  } else {
    console.log('  ❌ content.css does not exist!');
    errors.push('content.css file is missing');
    hasErrors = true;
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  if (hasErrors) {
    console.log('❌ BUILD VERIFICATION FAILED\n');
    console.log('Errors:');
    errors.forEach(error => console.log(`  - ${error}`));
    if (warnings.length > 0) {
      console.log('\nWarnings:');
      warnings.forEach(warning => console.log(`  - ${warning}`));
    }
    console.log('\n⚠️  Please fix the errors before submitting to Chrome Web Store.');
    process.exit(1);
  } else {
    console.log('✅ BUILD VERIFICATION PASSED\n');
    if (warnings.length > 0) {
      console.log('Warnings:');
      warnings.forEach(warning => console.log(`  - ${warning}`));
      console.log('');
    }
    console.log('✨ Your extension is ready to be submitted to Chrome Web Store!');
    process.exit(0);
  }
}

verifyBuild();






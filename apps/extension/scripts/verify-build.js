#!/usr/bin/env node

/**
 * Script de vérification des fichiers de build
 * Vérifie que tous les fichiers référencés dans manifest.json existent dans dist/
 */

const fs = require('fs');
const path = require('path');

const distDir = path.resolve(__dirname, '../dist');
const manifestPath = path.resolve(__dirname, '../dist/manifest.json');

console.log('🔍 Vérification des fichiers de build...\n');

if (!fs.existsSync(distDir)) {
  console.error('❌ Le dossier dist/ n\'existe pas. Lancez d\'abord: pnpm build:prod');
  process.exit(1);
}

if (!fs.existsSync(manifestPath)) {
  console.error('❌ Le fichier manifest.json n\'existe pas dans dist/');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
const errors = [];
const warnings = [];

// Fonction pour vérifier si un fichier existe
function checkFile(filePath, context) {
  const fullPath = path.resolve(distDir, filePath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`❌ ${context}: ${filePath} n'existe pas`);
    return false;
  }
  return true;
}

// Fonction pour vérifier si un dossier existe
function checkDirectory(dirPath, context) {
  const fullPath = path.resolve(distDir, dirPath);
  if (!fs.existsSync(fullPath)) {
    warnings.push(`⚠️  ${context}: Le dossier ${dirPath} n'existe pas`);
    return false;
  }
  return true;
}

// Vérifier les icônes
console.log('📸 Vérification des icônes...');
if (manifest.icons) {
  Object.values(manifest.icons).forEach(icon => {
    checkFile(icon, 'Icon');
  });
}

if (manifest.action?.default_icon) {
  Object.values(manifest.action.default_icon).forEach(icon => {
    checkFile(icon, 'Action icon');
  });
}

// Vérifier le background script
console.log('🔧 Vérification du background script...');
if (manifest.background?.service_worker) {
  checkFile(manifest.background.service_worker, 'Background script');
}

// Vérifier les content scripts
console.log('📄 Vérification des content scripts...');
if (manifest.content_scripts) {
  manifest.content_scripts.forEach((script, index) => {
    if (script.js) {
      script.js.forEach(jsFile => {
        checkFile(jsFile, `Content script JS [${index}]`);
      });
    }
    if (script.css) {
      script.css.forEach(cssFile => {
        checkFile(cssFile, `Content script CSS [${index}]`);
      });
    }
  });
}

// Vérifier le popup
console.log('🎯 Vérification du popup...');
if (manifest.action?.default_popup) {
  checkFile(manifest.action.default_popup, 'Popup');
}

// Vérifier la page d'options
console.log('⚙️  Vérification de la page d\'options...');
if (manifest.options_page) {
  checkFile(manifest.options_page, 'Options page');
}

// Vérifier les web_accessible_resources
console.log('🌐 Vérification des web_accessible_resources...');
if (manifest.web_accessible_resources && manifest.web_accessible_resources.length > 0) {
  manifest.web_accessible_resources.forEach((resource, index) => {
    if (resource.resources) {
      resource.resources.forEach(res => {
        // Vérifier si c'est un pattern (avec *)
        if (res.includes('*')) {
          const dirPath = res.replace('/*', '');
          checkDirectory(dirPath, `Web accessible resource [${index}]`);
        } else {
          checkFile(res, `Web accessible resource [${index}]`);
        }
      });
    }
  });
}

// Vérifier _locales
console.log('🌍 Vérification des traductions...');
if (manifest.default_locale) {
  const localesDir = path.resolve(distDir, '_locales');
  if (fs.existsSync(localesDir)) {
    const locales = fs.readdirSync(localesDir);
    if (locales.length === 0) {
      warnings.push('⚠️  Le dossier _locales est vide');
    }
  } else {
    warnings.push('⚠️  Le dossier _locales n\'existe pas');
  }
}

// Afficher les résultats
console.log('\n' + '='.repeat(50));
console.log('📊 RÉSULTATS DE LA VÉRIFICATION\n');

if (errors.length === 0 && warnings.length === 0) {
  console.log('✅ Tous les fichiers sont présents !\n');
  process.exit(0);
}

if (errors.length > 0) {
  console.log('❌ ERREURS (fichiers manquants):\n');
  errors.forEach(error => console.log(`  ${error}`));
  console.log('');
}

if (warnings.length > 0) {
  console.log('⚠️  AVERTISSEMENTS:\n');
  warnings.forEach(warning => console.log(`  ${warning}`));
  console.log('');
}

if (errors.length > 0) {
  console.log('💡 SOLUTION:');
  console.log('  1. Vérifiez que tous les fichiers source existent');
  console.log('  2. Vérifiez que vite.config.ts copie bien tous les fichiers nécessaires');
  console.log('  3. Relancez: pnpm build:prod\n');
  process.exit(1);
}

process.exit(0);


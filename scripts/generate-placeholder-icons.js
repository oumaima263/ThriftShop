#!/usr/bin/env node

/**
 * Generate placeholder icons for mobile app and Safari extension
 * These are simple colored squares - replace with actual branding later
 */

const fs = require('fs');
const path = require('path');

// Simple PNG generator (creates a solid color square)
function createPNG(width, height, r, g, b) {
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;  // bit depth
  ihdrData[9] = 2;  // color type (RGB)
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdr = createChunk('IHDR', ihdrData);
  
  // IDAT chunk (image data)
  const rawData = [];
  for (let y = 0; y < height; y++) {
    rawData.push(0); // filter byte
    for (let x = 0; x < width; x++) {
      rawData.push(r, g, b);
    }
  }
  
  const zlib = require('zlib');
  const compressed = zlib.deflateSync(Buffer.from(rawData));
  const idat = createChunk('IDAT', compressed);
  
  // IEND chunk
  const iend = createChunk('IEND', Buffer.alloc(0));
  
  return Buffer.concat([signature, ihdr, idat, iend]);
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  
  const typeBuffer = Buffer.from(type);
  const crc = crc32(Buffer.concat([typeBuffer, data]));
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc, 0);
  
  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

// CRC32 implementation
function crc32(buffer) {
  let crc = 0xFFFFFFFF;
  const table = makeCRCTable();
  
  for (let i = 0; i < buffer.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buffer[i]) & 0xFF];
  }
  
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function makeCRCTable() {
  const table = new Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  return table;
}

// ThriftShop brand color: #0f0f23 (dark purple)
const brandColor = { r: 15, g: 15, b: 35 };
// Accent color for icon: #10b981 (emerald green)  
const accentColor = { r: 16, g: 185, b: 129 };

const projectRoot = path.join(__dirname, '..');

// Mobile app assets
const mobileAssets = [
  { name: 'icon.png', size: 1024 },
  { name: 'splash.png', size: 1284, height: 2778 },
  { name: 'adaptive-icon.png', size: 1024 },
  { name: 'favicon.png', size: 32 },
];

// Safari extension icons
const safariIcons = [16, 32, 48, 96, 128, 256, 512];

console.log('🎨 Generating placeholder icons...\n');

// Create mobile assets
const mobileDir = path.join(projectRoot, 'apps', 'mobile', 'assets');
if (!fs.existsSync(mobileDir)) {
  fs.mkdirSync(mobileDir, { recursive: true });
}

mobileAssets.forEach(asset => {
  const width = asset.size;
  const height = asset.height || asset.size;
  const filePath = path.join(mobileDir, asset.name);
  
  // Use accent color for icons, brand color for splash
  const color = asset.name === 'splash.png' ? brandColor : accentColor;
  const png = createPNG(width, height, color.r, color.g, color.b);
  
  fs.writeFileSync(filePath, png);
  console.log(`✅ Created: apps/mobile/assets/${asset.name} (${width}x${height})`);
});

// Create Safari extension icons
const safariDir = path.join(projectRoot, 'apps', 'mobile', 'ios', 'ThriftShopExtension', 'Resources', 'images');
if (!fs.existsSync(safariDir)) {
  fs.mkdirSync(safariDir, { recursive: true });
}

safariIcons.forEach(size => {
  const filePath = path.join(safariDir, `icon-${size}.png`);
  const png = createPNG(size, size, accentColor.r, accentColor.g, accentColor.b);
  
  fs.writeFileSync(filePath, png);
  console.log(`✅ Created: ios/.../images/icon-${size}.png (${size}x${size})`);
});

console.log('\n🎉 All placeholder icons generated!');
console.log('⚠️  Replace these with actual branded images before store submission.');
























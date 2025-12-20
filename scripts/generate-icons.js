/**
 * Icon Generator Script
 * 
 * Generates placeholder icons for mobile app and Safari extension.
 * These are valid PNG files that can be replaced with actual branded icons.
 * 
 * Usage: node scripts/generate-icons.js
 * 
 * For production, replace these with your actual branded icons.
 */

const fs = require('fs');
const path = require('path');

// Minimal valid PNG (1x1 pixel, ThriftShop brand color #10B981)
// This is a valid PNG file, not an empty placeholder
const createMinimalPNG = (width, height, color = { r: 16, g: 185, b: 129 }) => {
  // PNG signature
  const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  
  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);  // width
  ihdrData.writeUInt32BE(height, 4); // height
  ihdrData.writeUInt8(8, 8);         // bit depth
  ihdrData.writeUInt8(2, 9);         // color type (RGB)
  ihdrData.writeUInt8(0, 10);        // compression
  ihdrData.writeUInt8(0, 11);        // filter
  ihdrData.writeUInt8(0, 12);        // interlace
  
  const ihdrChunk = createChunk('IHDR', ihdrData);
  
  // IDAT chunk (image data)
  const zlib = require('zlib');
  const rawData = Buffer.alloc(height * (1 + width * 3));
  
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 3);
    rawData[rowStart] = 0; // filter byte
    for (let x = 0; x < width; x++) {
      const pixelStart = rowStart + 1 + x * 3;
      rawData[pixelStart] = color.r;
      rawData[pixelStart + 1] = color.g;
      rawData[pixelStart + 2] = color.b;
    }
  }
  
  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressedData);
  
  // IEND chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));
  
  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
};

const createChunk = (type, data) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  
  const typeBuffer = Buffer.from(type);
  const crc = crc32(Buffer.concat([typeBuffer, data]));
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc, 0);
  
  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
};

// CRC32 calculation for PNG chunks
const crc32 = (data) => {
  let crc = 0xFFFFFFFF;
  const table = [];
  
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  
  for (let i = 0; i < data.length; i++) {
    crc = table[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8);
  }
  
  return (crc ^ 0xFFFFFFFF) >>> 0;
};

// ThriftShop brand colors
const brandGreen = { r: 16, g: 185, b: 129 };  // #10B981

// Directories to create
const dirs = [
  'apps/mobile/assets',
  'apps/mobile/ios/ThriftShopExtension/Resources/images',
];

// Icons to generate
const icons = [
  // Mobile app icons
  { path: 'apps/mobile/assets/icon.png', size: 1024 },
  { path: 'apps/mobile/assets/adaptive-icon.png', size: 1024 },
  { path: 'apps/mobile/assets/favicon.png', size: 48 },
  { path: 'apps/mobile/assets/splash.png', size: 1284, height: 2778 }, // iPhone splash
  
  // Safari extension icons
  { path: 'apps/mobile/ios/ThriftShopExtension/Resources/images/icon-16.png', size: 16 },
  { path: 'apps/mobile/ios/ThriftShopExtension/Resources/images/icon-32.png', size: 32 },
  { path: 'apps/mobile/ios/ThriftShopExtension/Resources/images/icon-48.png', size: 48 },
  { path: 'apps/mobile/ios/ThriftShopExtension/Resources/images/icon-96.png', size: 96 },
  { path: 'apps/mobile/ios/ThriftShopExtension/Resources/images/icon-128.png', size: 128 },
  { path: 'apps/mobile/ios/ThriftShopExtension/Resources/images/icon-256.png', size: 256 },
  { path: 'apps/mobile/ios/ThriftShopExtension/Resources/images/icon-512.png', size: 512 },
];

console.log('🎨 Generating ThriftShop icons...\n');

// Create directories
dirs.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`📁 Created directory: ${dir}`);
  }
});

// Generate icons
icons.forEach(icon => {
  const fullPath = path.join(process.cwd(), icon.path);
  const width = icon.size;
  const height = icon.height || icon.size;
  
  try {
    const pngData = createMinimalPNG(width, height, brandGreen);
    fs.writeFileSync(fullPath, pngData);
    console.log(`✅ Generated: ${icon.path} (${width}x${height})`);
  } catch (error) {
    console.error(`❌ Failed to generate: ${icon.path} - ${error.message}`);
  }
});

console.log('\n🎉 Icon generation complete!');
console.log('\n📝 NOTE: These are temporary branded placeholders.');
console.log('   Replace them with your actual logo/icons for production.');
console.log('   Recommended: Use a tool like https://www.appicon.co/ to generate');
console.log('   all required icon sizes from your logo.\n');
























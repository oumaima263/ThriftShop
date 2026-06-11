/**
 * Generate all app icons from the ThriftShop logo
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const LOGO_PATH = path.join(__dirname, '..', 'logo thrift shop.png');
const IMAGE_PATH = path.join(__dirname, '..', 'image thriftshop complete.png');

async function generateIcons() {
  console.log('🎨 Generating ThriftShop icons from logo...\n');

  // Ensure directories exist
  const dirs = [
    'apps/mobile/assets',
    'apps/mobile/ios/ThriftShopExtension/Resources/images',
    'apps/web/public',
    'apps/extension/public',
  ];

  dirs.forEach(dir => {
    const fullPath = path.join(__dirname, '..', dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });

  // Mobile app icons (square, from logo)
  const mobileIcons = [
    { name: 'apps/mobile/assets/icon.png', size: 1024 },
    { name: 'apps/mobile/assets/adaptive-icon.png', size: 1024 },
    { name: 'apps/mobile/assets/favicon.png', size: 48 },
  ];

  for (const icon of mobileIcons) {
    try {
      await sharp(LOGO_PATH)
        .resize(icon.size, icon.size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
        .png()
        .toFile(path.join(__dirname, '..', icon.name));
      console.log(`✅ ${icon.name} (${icon.size}x${icon.size})`);
    } catch (err) {
      console.error(`❌ ${icon.name}: ${err.message}`);
    }
  }

  // Splash screen (use the complete image, or logo with padding)
  try {
    await sharp(IMAGE_PATH)
      .resize(1284, 2778, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .png()
      .toFile(path.join(__dirname, '..', 'apps/mobile/assets/splash.png'));
    console.log(`✅ apps/mobile/assets/splash.png (1284x2778)`);
  } catch (err) {
    // Fallback to logo if complete image doesn't work
    try {
      await sharp(LOGO_PATH)
        .resize(1284, 2778, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
        .png()
        .toFile(path.join(__dirname, '..', 'apps/mobile/assets/splash.png'));
      console.log(`✅ apps/mobile/assets/splash.png (1284x2778) [from logo]`);
    } catch (err2) {
      console.error(`❌ splash.png: ${err2.message}`);
    }
  }

  // Safari extension icons
  const safariSizes = [16, 32, 48, 96, 128, 256, 512];
  for (const size of safariSizes) {
    try {
      await sharp(LOGO_PATH)
        .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
        .png()
        .toFile(path.join(__dirname, '..', `apps/mobile/ios/ThriftShopExtension/Resources/images/icon-${size}.png`));
      console.log(`✅ Safari icon-${size}.png`);
    } catch (err) {
      console.error(`❌ Safari icon-${size}.png: ${err.message}`);
    }
  }

  // Web public icons
  try {
    await sharp(LOGO_PATH)
      .resize(192, 192, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(__dirname, '..', 'apps/web/public/icon-192.png'));
    console.log(`✅ apps/web/public/icon-192.png`);

    await sharp(LOGO_PATH)
      .resize(512, 512, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(__dirname, '..', 'apps/web/public/icon-512.png'));
    console.log(`✅ apps/web/public/icon-512.png`);

    await sharp(LOGO_PATH)
      .resize(32, 32, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(__dirname, '..', 'apps/web/public/favicon.png'));
    console.log(`✅ apps/web/public/favicon.png`);

    // Copy logo to web public
    await sharp(LOGO_PATH)
      .resize(400, 400, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(__dirname, '..', 'apps/web/public/logo.png'));
    console.log(`✅ apps/web/public/logo.png`);
  } catch (err) {
    console.error(`❌ Web icons: ${err.message}`);
  }

  // Extension icons
  const extSizes = [16, 32, 48, 128];
  for (const size of extSizes) {
    try {
      await sharp(LOGO_PATH)
        .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
        .png()
        .toFile(path.join(__dirname, '..', `apps/extension/public/icon-${size}.png`));
      console.log(`✅ Extension icon-${size}.png`);
    } catch (err) {
      console.error(`❌ Extension icon-${size}.png: ${err.message}`);
    }
  }

  console.log('\n🎉 Icon generation complete!');
}

generateIcons().catch((error) => {
  console.error('Icon generation failed:', error);
  process.exitCode = 1;
});
























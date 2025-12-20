const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function cropAndGenerate() {
  const logoPath = path.join(__dirname, '..', 'logo thrift shop.png');
  
  // Get image metadata
  const metadata = await sharp(logoPath).metadata();
  console.log('Original size:', metadata.width, 'x', metadata.height);
  
  // Crop left half of the logo
  const halfWidth = Math.floor(metadata.width / 2);
  
  const croppedPath = path.join(__dirname, '..', 'logo-cropped.png');
  await sharp(logoPath)
    .extract({ left: 0, top: 0, width: halfWidth, height: metadata.height })
    .toFile(croppedPath);
  console.log('✅ logo-cropped.png (left half)');
  
  // Store icon 128x128
  await sharp(croppedPath)
    .resize(128, 128, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .png()
    .toFile(path.join(__dirname, '..', 'store-icon-128.png'));
  console.log('✅ store-icon-128.png');

  // Screenshot 1280x800
  await sharp(croppedPath)
    .resize(700, 700, { fit: 'contain', background: { r: 16, g: 185, b: 129, alpha: 1 } })
    .extend({
      top: 50,
      bottom: 50,
      left: 290,
      right: 290,
      background: { r: 16, g: 185, b: 129, alpha: 1 }
    })
    .flatten({ background: { r: 16, g: 185, b: 129 } })
    .png()
    .toFile(path.join(__dirname, '..', 'screenshot-1280x800.png'));
  console.log('✅ screenshot-1280x800.png');

  // Mobile icons
  const mobileAssetsDir = path.join(__dirname, '..', 'apps/mobile/assets');
  
  await sharp(croppedPath)
    .resize(1024, 1024, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toFile(path.join(mobileAssetsDir, 'icon.png'));
    
  await sharp(croppedPath)
    .resize(1024, 1024, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toFile(path.join(mobileAssetsDir, 'adaptive-icon.png'));

  await sharp(croppedPath)
    .resize(48, 48, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toFile(path.join(mobileAssetsDir, 'favicon.png'));
  console.log('✅ Mobile icons updated');

  // Splash with cropped logo
  await sharp(croppedPath)
    .resize(800, 800, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .extend({
      top: 989,
      bottom: 989,
      left: 242,
      right: 242,
      background: { r: 255, g: 255, b: 255, alpha: 1 }
    })
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .png()
    .toFile(path.join(mobileAssetsDir, 'splash.png'));
  console.log('✅ Splash screen updated');

  // Extension icons
  const extDir = path.join(__dirname, '..', 'apps/extension/public');
  const extSizes = [16, 32, 48, 128];
  for (const size of extSizes) {
    await sharp(croppedPath)
      .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(extDir, `icon-${size}.png`));
  }
  console.log('✅ Extension icons updated');

  // Safari extension icons
  const safariDir = path.join(__dirname, '..', 'apps/mobile/ios/ThriftShopExtension/Resources/images');
  const safariSizes = [16, 32, 48, 96, 128, 256, 512];
  for (const size of safariSizes) {
    await sharp(croppedPath)
      .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(safariDir, `icon-${size}.png`));
  }
  console.log('✅ Safari extension icons updated');

  // Web icons
  const webDir = path.join(__dirname, '..', 'apps/web/public');
  
  await sharp(croppedPath)
    .resize(400, 400, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toFile(path.join(webDir, 'logo.png'));

  await sharp(croppedPath)
    .resize(192, 192, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toFile(path.join(webDir, 'icon-192.png'));

  await sharp(croppedPath)
    .resize(512, 512, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toFile(path.join(webDir, 'icon-512.png'));

  await sharp(croppedPath)
    .resize(32, 32, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png()
    .toFile(path.join(webDir, 'favicon.png'));
  console.log('✅ Web icons updated');

  console.log('\n🎉 All done! Logo cropped and all icons regenerated.');
}

cropAndGenerate().catch(console.error);
























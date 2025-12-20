# 🚀 ThriftShop - Store Publishing Guide

## Quick Links
- [Chrome Web Store](#-chrome-web-store) - $5 one-time fee
- [Google Play Store](#-google-play-store) - $25 one-time fee
- [Apple App Store](#-apple-app-store) - $99/year

---

## 🌐 Chrome Web Store

### One-Time Setup (5 minutes)

1. **Pay $5 developer fee:**
   - Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
   - Sign in with Google
   - Pay $5 one-time registration fee

2. **Build extension:**
   ```bash
   cd apps/extension
   pnpm install
   pnpm build:prod
   ```

3. **Create ZIP file:**
   ```bash
   cd dist
   # Windows:
   Compress-Archive -Path * -DestinationPath ../thriftshop-extension.zip
   # Mac/Linux:
   zip -r ../thriftshop-extension.zip *
   ```

4. **Upload to Chrome Web Store:**
   - Go to [Developer Dashboard](https://chrome.google.com/webstore/devconsole)
   - Click **"New Item"**
   - Upload `thriftshop-extension.zip`
   - Fill in details (see below)
   - Submit for review

### Store Listing Details

```
Name: ThriftShop - Where Coupons Are King!

Summary (132 chars max):
Pop some tags! Auto-find and apply the best promo codes at checkout. Save money on 10,000+ European stores. 100% free!

Description:
🎫 ThriftShop - Where Coupons Are King!

Never miss a discount again! ThriftShop automatically finds and applies the best promo codes when you shop online.

✨ FEATURES:
• Auto-detects checkout pages
• Tries all available codes automatically
• Keeps the code with the biggest discount
• Works on 10,000+ European stores
• Codes from YouTube, TikTok & influencers
• Real success rates from real users
• 100% FREE - No account needed

🔒 PRIVACY:
• No ads, ever
• We don't sell your data
• Minimal permissions required
• Open about affiliate partnerships

🌍 MADE FOR EUROPE:
• 24 languages supported
• European stores covered
• GDPR compliant

💚 TRANSPARENT:
• We clearly mark affiliate links
• Codes ranked by quality, not commission
• Public user feedback on every code

Start saving today! Pop some tags! 🎫

Category: Shopping
Language: English (add more later)
```

### Required Images

| Asset | Size | Description |
|-------|------|-------------|
| Icon | 128x128 | Extension icon |
| Screenshot 1 | 1280x800 | Extension popup |
| Screenshot 2 | 1280x800 | Auto-apply in action |
| Promo Tile | 440x280 | Promotional image |

### Review Time
- Usually 1-3 business days
- Can take up to 2 weeks if issues

---

## 📱 Google Play Store

### One-Time Setup

1. **Create Developer Account:**
   - Go to [Google Play Console](https://play.google.com/console)
   - Pay $25 one-time registration fee
   - Complete identity verification

2. **Setup EAS (Expo Application Services):**
   ```bash
   # Install EAS CLI
   npm install -g eas-cli
   
   # Login to Expo
   eas login
   
   # Configure project
   cd apps/mobile
   eas build:configure
   ```

3. **Build Android APK/AAB:**
   ```bash
   # Build for Play Store (AAB format)
   eas build --platform android --profile production
   
   # This will give you a download link for the .aab file
   ```

4. **Upload to Play Store:**
   - Go to [Play Console](https://play.google.com/console)
   - Create new app
   - Upload AAB file
   - Fill store listing
   - Submit for review

### Store Listing Details

```
App Name: ThriftShop - Promo Codes

Short Description (80 chars):
Find & auto-apply promo codes. Save money on 10,000+ European stores! 🎫

Full Description:
🎫 ThriftShop - Where Coupons Are King!

Pop some tags and never miss a discount! ThriftShop helps you find the best promo codes for your favorite European stores.

✨ FEATURES:
• Browse 10,000+ promo codes
• Codes from YouTube, TikTok & influencers  
• Real success rates from real users
• Copy codes with one tap
• Save favorite stores
• Get notified about new codes
• 24 European languages

🔒 PRIVACY FIRST:
• No ads
• No data selling
• Minimal permissions

💰 100% FREE
No hidden costs. No premium tier. Just savings.

Start saving today! 🎫

Category: Shopping
Content Rating: Everyone
```

### Required Assets

| Asset | Size |
|-------|------|
| App Icon | 512x512 PNG |
| Feature Graphic | 1024x500 |
| Screenshots | Min 2, 16:9 or 9:16 |
| Privacy Policy URL | Required |

### Review Time
- Usually 1-7 days for new apps
- Updates typically reviewed within 24-48 hours

---

## 🍎 Apple App Store

### One-Time Setup

1. **Enroll in Apple Developer Program:**
   - Go to [Apple Developer](https://developer.apple.com/programs/)
   - Pay $99/year
   - Complete identity verification (can take 24-48 hours)

2. **Create App Store Connect Entry:**
   - Go to [App Store Connect](https://appstoreconnect.apple.com)
   - Click **"My Apps"** → **"+"** → **"New App"**
   - Fill in basic info

3. **Build iOS App:**
   ```bash
   # Make sure you have Xcode installed (Mac only!)
   
   cd apps/mobile
   
   # Build for App Store
   eas build --platform ios --profile production
   
   # Submit to App Store
   eas submit --platform ios
   ```

### Store Listing Details

```
App Name: ThriftShop - Promo Codes

Subtitle (30 chars):
Where Coupons Are King!

Promotional Text (170 chars):
🎫 Pop some tags! Find the best promo codes for 10,000+ European stores. Real success rates, influencer codes, and more!

Description:
ThriftShop - Where Coupons Are King! 🎫

Never miss a discount again! ThriftShop helps you find and use the best promo codes when shopping online across Europe.

FEATURES:
• 10,000+ active promo codes
• Codes from YouTube, TikTok & influencers
• Real success rates from real users
• One-tap copy
• Favorite stores
• 24 European languages supported

PRIVACY:
• No ads
• No data selling  
• Transparent about partnerships

100% FREE - Start saving today!

Keywords: promo codes, coupons, discounts, shopping, deals, savings, Europe

Category: Shopping
```

### Required Assets

| Asset | Size |
|-------|------|
| App Icon | 1024x1024 PNG (no alpha) |
| Screenshots iPhone 6.7" | 1290x2796 |
| Screenshots iPhone 6.5" | 1284x2778 |
| Screenshots iPad 12.9" | 2048x2732 |

### Review Time
- Usually 24-48 hours
- Can take up to 1 week

---

## 🎯 Quick Deployment Commands

### All-in-One Build Script

```bash
# Build everything
pnpm build

# Build Chrome Extension
cd apps/extension && pnpm build:prod && cd ..

# Build Android
cd apps/mobile && eas build --platform android --profile production && cd ..

# Build iOS (Mac only)
cd apps/mobile && eas build --platform ios --profile production && cd ..
```

### Automated Submission (After First Manual Setup)

```bash
# Submit Android update
eas submit --platform android

# Submit iOS update
eas submit --platform ios
```

---

## 📋 Checklist Before Publishing

### Chrome Extension
- [ ] Extension icon (128x128)
- [ ] Screenshots (1280x800)
- [ ] Privacy policy URL
- [ ] Tested on Chrome

### Android
- [ ] App icon (512x512)
- [ ] Feature graphic (1024x500)
- [ ] Screenshots (phone + tablet)
- [ ] Privacy policy URL
- [ ] Tested on physical device

### iOS
- [ ] App icon (1024x1024)
- [ ] Screenshots (multiple sizes)
- [ ] Privacy policy URL
- [ ] Apple Developer account ($99/year)
- [ ] Tested on physical device or simulator

---

## 🔗 Useful Links

| Platform | Link |
|----------|------|
| Chrome Developer Dashboard | https://chrome.google.com/webstore/devconsole |
| Google Play Console | https://play.google.com/console |
| App Store Connect | https://appstoreconnect.apple.com |
| EAS Build Dashboard | https://expo.dev |
| Privacy Policy Generator | https://app-privacy-policy-generator.firebaseapp.com |

---

## 💡 Tips

1. **Start with Chrome** - Easiest and cheapest ($5)
2. **Then Android** - $25, review is straightforward
3. **iOS last** - $99/year, strictest review process
4. **Privacy Policy** - Required for all stores, use a generator
5. **Screenshots** - Make them pretty, they matter!


























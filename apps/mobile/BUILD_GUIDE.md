# ThriftShop Mobile Build Guide

## Prerequisites

1. **Node.js** - LTS version recommended (v18 or v20)
2. **pnpm** - Package manager
3. **EAS CLI** - For cloud builds: `npm install -g eas-cli`
4. **Expo Go** - For development testing on physical devices

## Project Structure

```
apps/mobile/
├── app/           # Expo Router pages
├── src/           # Source code
├── ios/           # Native iOS project
├── android/       # Native Android project
├── assets/        # Images and fonts
├── app.json       # Expo config
├── eas.json       # EAS Build config
└── package.json
```

## Development Setup

```bash
# From monorepo root
cd apps/mobile

# Install dependencies
pnpm install

# Start development server
pnpm start
# or
npx expo start
```

## Running on Devices

### iOS Simulator (Mac only)

```bash
npx expo run:ios
```

### Android Emulator

```bash
npx expo run:android
```

### Physical Device with Expo Go

1. Install Expo Go app on your phone
2. Run `npx expo start`
3. Scan the QR code

## Building with EAS

### Development Build (internal testing)

```bash
# Android APK
eas build --profile development --platform android

# iOS Simulator
eas build --profile development --platform ios
```

### Preview Build (internal distribution)

```bash
# Android APK
eas build --profile preview --platform android

# iOS (requires Apple Developer account)
eas build --profile preview --platform ios
```

### Production Build (store submission)

```bash
# Android App Bundle (for Play Store)
eas build --profile production --platform android

# iOS (for App Store)
eas build --profile production --platform ios
```

## Local Builds (Without EAS)

### Android

```bash
cd android
./gradlew assembleRelease
# APK at: android/app/build/outputs/apk/release/
```

### iOS (Mac only)

```bash
cd ios
pod install
xcodebuild -workspace ThriftShop.xcworkspace -scheme ThriftShop -configuration Release
```

## Environment Variables

Set in `eas.json` or use EAS Secrets:

```bash
eas secret:create --name API_URL --value "https://api.thriftshop.me"
```

## Submitting to Stores

### Google Play

1. Update `eas.json` with service account key path
2. `eas submit --platform android`

### Apple App Store

1. Configure Apple credentials in `eas.json`
2. `eas submit --platform ios`

## Troubleshooting

### Clean Build

```bash
# Clear caches
npx expo start --clear
rm -rf node_modules
pnpm install
```

### Prebuild Native Projects

```bash
npx expo prebuild --clean
```

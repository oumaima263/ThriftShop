## 🍎 Guide: Publish to Apple App Store (iOS)

> Quick path to get the iOS app built with EAS and submitted to App Store Connect.

---

### 1) Prerequisites
- Apple Developer Program account (paid, $99/year).
- Mac or EAS cloud builds (we use EAS).
- Expo account + EAS CLI: `npm install -g eas-cli` then `eas login`.
- Project linked to Expo: from `apps/mobile`, run `eas init` if not already linked.
- Real `projectId` in `apps/mobile/app.json` under `extra.eas.projectId` (EAS writes this during init).

---

### 2) Configure environment
- In `apps/mobile`, ensure `eas.json` has a `production` profile (already present):
  - iOS `autoIncrement: true` for version/build bumping.
- Add required env (API endpoint, etc.) via `app.config.js` / `app.json` or `EXPO_PUBLIC_*` vars as needed.

---

### 3) Credentials (managed by EAS)
Run from `apps/mobile`:
```
eas credentials
```
- Let EAS generate a Distribution Certificate and Provisioning Profile (recommended).
- Or provide your own certificate/profiles if your team already has them.
- Apple ID used here must have App Manager permissions.

---

### 4) Create the App in App Store Connect
- Log in: https://appstoreconnect.apple.com
- Go to “My Apps” → “+” → “New App”
  - Platform: iOS
  - Name: ThriftShop (or final name)
  - Primary language: your choice
  - Bundle ID: `me.thriftshop.app` (must match `ios.bundleIdentifier` in `app.json`)
  - SKU: any unique string (e.g., `thriftshop-ios`)
  - User access: Full

---

### 5) Build with EAS (iOS)
From project root:
```
cd apps/mobile
eas whoami
eas build --platform ios --profile production
```
- This triggers a cloud build. Typical output is an IPA ready for submission.
- Track progress at https://expo.dev/accounts/<your-account>/projects/thriftshop/builds

---

### 6) Submit to App Store Connect
If you want auto-submit (after build completes):
```
eas submit --platform ios --latest
```
Or specify the file:
```
eas submit --platform ios --path dist/*.ipa
```
You may be prompted for:
- Apple ID email
- App-specific password (recommended) or Session-based auth

---

### 7) Store listing checklist
Prepare before submission:
- App name, subtitle
- Privacy policy URL (e.g., https://thriftshop.me/privacy)
- Support URL (e.g., https://thriftshop.me/support)
- Keywords, category
- Screenshots (6.7" and 5.5" devices), app icon 1024x1024
- Description and promotional text
- Age rating questionnaire
- Encryption question: typically “Uses standard encryption” → answer per Apple flow

---

### 8) TestFlight (optional but recommended)
- In App Store Connect → TestFlight, add internal testers.
- Upload the build (auto if you used `eas submit --platform ios --latest`).
- Enable public link for external testers if needed (requires App Review for beta).

---

### 9) Common issues
- **Invalid Bundle ID**: Ensure `ios.bundleIdentifier` in `app.json` matches App Store Connect bundle ID.
- **Signing errors**: Re-run `eas credentials` and let EAS manage certs/profiles.
- **Build fails**: Check `eas build:inspect --id <build-id>` or the Expo build page logs.
- **Versioning**: iOS requires unique `version` + `buildNumber`. With `autoIncrement: true`, EAS bumps it automatically.

---

### 10) Commands reference
```
# Login
eas login

# Link project (writes projectId)
cd apps/mobile
eas init

# Build for production
eas build --platform ios --profile production

# Submit latest build to App Store Connect
eas submit --platform ios --latest
```

If you want me to run any of these steps for you, let me know which Apple/Expo accounts and whether to use managed credentials. I’ll then execute the commands from `apps/mobile`.
























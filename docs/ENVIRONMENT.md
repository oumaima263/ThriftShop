## Environment Configuration

Set the following variables **before building the Next.js web app** so that the
download/install buttons point to the final store listings (required by Apple /
Google / Chrome Web Store reviewers).

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_CHROME_WEBSTORE_URL` | Chrome Web Store URL | `https://chrome.google.com/webstore/detail/thriftshop/<EXTENSION_ID>` |
| `NEXT_PUBLIC_FIREFOX_ADDON_URL` | Firefox Add-on URL | `https://addons.mozilla.org/firefox/addon/thriftshop` |
| `NEXT_PUBLIC_EDGE_ADDON_URL` | Microsoft Edge Add-on URL | `https://microsoftedge.microsoft.com/addons/detail/thriftshop/<EXTENSION_ID>` |
| `NEXT_PUBLIC_SAFARI_EXTENSION_URL` | Safari extension / Mac App Store URL | `https://apps.apple.com/app/idXXXXXXXXXX` |
| `NEXT_PUBLIC_IOS_APP_URL` | iOS App Store listing | `https://apps.apple.com/app/idXXXXXXXXXX` |
| `NEXT_PUBLIC_ANDROID_APP_URL` | Google Play listing | `https://play.google.com/store/apps/details?id=com.company.thriftshop` |

> **Tip:** Create a `.env.local` (not committed) and add the values there before running `pnpm next build`.




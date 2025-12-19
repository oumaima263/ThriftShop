## Environment Configuration

### Store URLs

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
| `NEXT_PUBLIC_ANDROID_APP_URL` | Google Play listing | `https://play.google.com/store/apps/details?id=me.thriftshop.app` |

### Affiliate Networks

| Variable | Description | Current Value |
|----------|-------------|---------------|
| `NEXT_PUBLIC_AWIN_PUBLISHER_ID` | AWIN Publisher ID | `2687410` ✅ |
| `NEXT_PUBLIC_CJ_PUBLISHER_ID` | CJ Affiliate Publisher ID | (pending) |
| `NEXT_PUBLIC_AMAZON_TAG` | Amazon Associates Tag (fallback) | `147514751350f-21` ✅ |
| | | **Note:** Tags are automatically selected by domain (UK is default):<br/>- UK: `147514751350f-21` (default)<br/>- FR: `1475147513505-21`<br/>- ES: `1475147513585-21`<br/>- IT: `147514751350b-21`<br/>- DE: `147514751350d-21` |
| `NEXT_PUBLIC_TRADEDOUBLER_PUBLISHER_ID` | TradeDoubler Publisher ID | `2457457` ✅ |

### Database & API

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/thriftshop` |
| `ADMIN_JWT_SECRET` | Secret for admin JWT tokens | `your-super-secret-key-change-in-prod` |

### Mobile App (Expo)

| Variable | Description | Current Value |
|----------|-------------|---------------|
| `EXPO_PUBLIC_API_URL` | API endpoint | `https://api.thriftshop.me` |
| `EXPO_PUBLIC_AWIN_PUBLISHER_ID` | AWIN Publisher ID | `2687410` |

> **Tip:** Create a `.env.local` (not committed) and add the values there before running `pnpm next build`.

---

## Quick Setup

```bash
# .env.local example
DATABASE_URL="postgresql://..."
ADMIN_JWT_SECRET="change-this-in-production"

# Affiliate IDs
NEXT_PUBLIC_AWIN_PUBLISHER_ID="2687410"
NEXT_PUBLIC_CJ_PUBLISHER_ID=""
NEXT_PUBLIC_AMAZON_TAG="1475147513505-21"  # Fallback tag (FR), locale-specific tags are auto-selected
```




# @thriftshop/i18n

Shared internationalization package for ThriftShop apps.

## Supported Languages (16 EU)

🇫🇷 French | 🇬🇧 English | 🇩🇪 German | 🇪🇸 Spanish | 🇮🇹 Italian | 🇵🇹 Portuguese | 🇳🇱 Dutch | 🇵🇱 Polish | 🇨🇿 Czech | 🇷🇴 Romanian | 🇭🇺 Hungarian | 🇬🇷 Greek | 🇸🇪 Swedish | 🇩🇰 Danish | 🇫🇮 Finnish | 🇳🇴 Norwegian

## Usage

### In Web/Mobile Apps

```typescript
import { locales, languages, t, getBrowserLanguage } from "@thriftshop/i18n";

// Get user's language
const lang = getBrowserLanguage();

// Get translations
const translations = locales[lang];

// Translate
t(translations, "common.appName"); // "ThriftShop"
t(translations, "coupons.percentage_off", { value: 20 }); // "20% off"
```

### Build Extension Locales

```bash
pnpm run build:extension
```

This converts unified JSON files to Chrome extension `messages.json` format.

## Structure

```
packages/i18n/
├── locales/          # Unified translation JSON files
│   ├── en.json
│   ├── fr.json
│   └── ...
├── src/
│   ├── index.ts      # Main exports
│   ├── types.ts      # TypeScript types
│   ├── languages.ts  # Language metadata
│   └── utils.ts      # Utility functions
└── scripts/
    └── build-extension-locales.js
```

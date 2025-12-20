type StoreLinkKey =
  | 'chrome'
  | 'firefox'
  | 'edge'
  | 'safari'
  | 'ios'
  | 'android';

type StoreLinkMap = Record<StoreLinkKey, string>;

const FALLBACK_LINK = '#';

const env = (key: string): string | undefined => {
  if (typeof process === 'undefined') return undefined;
  const value = process.env[key];
  if (!value) return undefined;
  return value.trim();
};

const rawLinks: StoreLinkMap = {
  chrome: env('NEXT_PUBLIC_CHROME_WEBSTORE_URL') ?? FALLBACK_LINK,
  firefox: env('NEXT_PUBLIC_FIREFOX_ADDON_URL') ?? FALLBACK_LINK,
  edge: env('NEXT_PUBLIC_EDGE_ADDON_URL') ?? FALLBACK_LINK,
  safari: env('NEXT_PUBLIC_SAFARI_EXTENSION_URL') ?? FALLBACK_LINK,
  ios: env('NEXT_PUBLIC_IOS_APP_URL') ?? FALLBACK_LINK,
  android: env('NEXT_PUBLIC_ANDROID_APP_URL') ?? FALLBACK_LINK,
};

const isConfigured = (url: string) => {
  if (!url || url === FALLBACK_LINK) return false;
  if (url.includes('example.com')) return false;
  if (url.toLowerCase().includes('your')) return false;
  return true;
};

export const storeLinks = rawLinks;

export const storeAvailability: Record<StoreLinkKey, boolean> = {
  chrome: isConfigured(rawLinks.chrome),
  firefox: isConfigured(rawLinks.firefox),
  edge: isConfigured(rawLinks.edge),
  safari: isConfigured(rawLinks.safari),
  ios: isConfigured(rawLinks.ios),
  android: isConfigured(rawLinks.android),
};

export const FALLBACK_STORE_LINK = FALLBACK_LINK;

























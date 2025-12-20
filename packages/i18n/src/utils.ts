import type { LanguageCode, Translations } from './types';

/**
 * Get browser language or fallback to default
 */
export function getBrowserLanguage(fallback: LanguageCode = 'fr'): LanguageCode {
  if (typeof window === 'undefined') return fallback;
  
  const browserLang = navigator.language?.split('-')[0] as LanguageCode;
  const supported: LanguageCode[] = ['en', 'fr', 'de', 'es', 'it', 'pt', 'nl', 'pl', 'cs', 'ro', 'hu', 'el', 'sv', 'da', 'fi', 'no'];
  
  return supported.includes(browserLang) ? browserLang : fallback;
}

/**
 * Get stored language preference
 */
export function getStoredLanguage(key = 'thriftshop-lang'): LanguageCode | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(key) as LanguageCode | null;
}

/**
 * Store language preference
 */
export function setStoredLanguage(code: LanguageCode, key = 'thriftshop-lang'): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, code);
}

/**
 * Get translation value by key path
 * Example: t(translations, 'common.appName') => 'ThriftShop'
 */
export function t(translations: Translations, path: string, params?: Record<string, string | number>): string {
  const keys = path.split('.');
  let value: unknown = translations;
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = (value as Record<string, unknown>)[key];
    } else {
      return path; // Return path if not found
    }
  }
  
  if (typeof value !== 'string') return path;
  
  // Replace parameters like {{value}}
  if (params) {
    return value.replace(/\{\{(\w+)\}\}/g, (_, key) => 
      String(params[key] ?? `{{${key}}}`)
    );
  }
  
  return value;
}

/**
 * Convert nested JSON translations to Chrome extension messages.json format
 */
export function toExtensionFormat(translations: Translations): Record<string, { message: string; description?: string }> {
  const result: Record<string, { message: string; description?: string }> = {};
  
  function flatten(obj: Record<string, unknown>, prefix = ''): void {
    for (const [key, value] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}_${key}` : key;
      
      if (typeof value === 'string') {
        // Convert {{param}} to $PARAM$
        const message = value.replace(/\{\{(\w+)\}\}/g, (_, p) => `$${p.toUpperCase()}$`);
        result[fullKey] = { message };
      } else if (typeof value === 'object' && value !== null) {
        flatten(value as Record<string, unknown>, fullKey);
      }
    }
  }
  
  flatten(translations as unknown as Record<string, unknown>);
  return result;
}

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { locales, supportedLocales } from '@dealdrop/i18n';

// Build resources from shared package
const resources = Object.fromEntries(
  supportedLocales.map(locale => [locale, { translation: locales[locale] }])
);

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: Localization.locale.split('-')[0],
    fallbackLng: 'en',
    supportedLngs: supportedLocales,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

/**
 * ThriftShop Shared i18n Package
 * 
 * This package provides unified translations across all apps:
 * - Web (Next.js)
 * - Mobile (React Native)
 * - Extension (Chrome)
 * 
 * Supports 16 European languages.
 */

export * from './types';
export * from './languages';
export * from './utils';

// Re-export locales for direct import
import en from '../locales/en.json';
import fr from '../locales/fr.json';
import de from '../locales/de.json';
import es from '../locales/es.json';
import it from '../locales/it.json';
import pt from '../locales/pt.json';
import nl from '../locales/nl.json';
import pl from '../locales/pl.json';
import cs from '../locales/cs.json';
import ro from '../locales/ro.json';
import hu from '../locales/hu.json';
import el from '../locales/el.json';
import sv from '../locales/sv.json';
import da from '../locales/da.json';
import fi from '../locales/fi.json';
import no from '../locales/no.json';

export const locales = {
  en, fr, de, es, it, pt, nl, pl, cs, ro, hu, el, sv, da, fi, no
};

export type LocaleCode = keyof typeof locales;
export const supportedLocales = Object.keys(locales) as LocaleCode[];

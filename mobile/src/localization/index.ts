/**
 * Localization manager supporting Kinyarwanda (rw), English (en), and French (fr).
 * Provides fallback resolution, localized date/number formatting, and decoupled UI vs AI language handling.
 */

import { enTranslations } from './en/translations.ts';
import { frTranslations } from './fr/translations.ts';
import { rwTranslations } from './rw/translations.ts';
import type { SupportedLanguage, TranslationDictionary } from './types.ts';

export type { SupportedLanguage, TranslationDictionary };

const DICTIONARIES: Record<SupportedLanguage, TranslationDictionary> = {
  rw: rwTranslations,
  en: enTranslations,
  fr: frTranslations,
};

const LOCALE_TAGS: Record<SupportedLanguage, string> = {
  rw: 'rw-RW',
  en: 'en-RW',
  fr: 'fr-RW',
};

export function isSupportedLanguage(value: string): value is SupportedLanguage {
  return value === 'rw' || value === 'en' || value === 'fr';
}

export function getDictionary(language: SupportedLanguage): TranslationDictionary {
  return DICTIONARIES[language] ?? DICTIONARIES.en;
}

/**
 * Resolves a dot-separated key path (e.g. 'errors.databaseBusy') with safe fallback to English.
 */
export function translate(
  language: SupportedLanguage,
  keyPath: `${keyof TranslationDictionary & string}.${string}`,
): string {
  const [section, key] = keyPath.split('.') as [keyof TranslationDictionary, string];
  const primaryDict = DICTIONARIES[language] ?? DICTIONARIES.en;
  const sectionObj = primaryDict[section] as Record<string, string> | undefined;
  if (sectionObj && typeof sectionObj[key] === 'string' && sectionObj[key].length > 0) {
    return sectionObj[key];
  }
  const fallbackSection = DICTIONARIES.en[section] as Record<string, string> | undefined;
  return (fallbackSection && fallbackSection[key]) || keyPath;
}

export function formatLocalizedDate(isoDate: string, language: SupportedLanguage): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  try {
    return new Intl.DateTimeFormat(LOCALE_TAGS[language] ?? 'en-RW', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(parsed);
  } catch {
    return parsed.toISOString().slice(0, 10);
  }
}

export function formatLocalizedNumber(value: number, language: SupportedLanguage): string {
  try {
    return new Intl.NumberFormat(LOCALE_TAGS[language] ?? 'en-RW').format(value);
  } catch {
    return String(value);
  }
}

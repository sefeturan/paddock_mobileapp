import { getCalendars, getLocales } from 'expo-localization';
import { useCallback, useMemo } from 'react';

import { useSettingsStore } from '@/stores/settingsStore';
import type { DateContext } from '@/utils/date';
import { en, type TranslationKey } from './en';
import { tr } from './tr';

export type Language = 'en' | 'tr';
export type { TranslationKey } from './en';

const DICTIONARIES: Record<Language, Record<TranslationKey, string>> = { en, tr };

/** Intl locale used for dates and numbers. en-GB gives '29 Nov' and 24-hour times. */
const INTL_LOCALE: Record<Language, string> = { en: 'en-GB', tr: 'tr-TR' };

export function deviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode;
  return code === 'tr' ? 'tr' : 'en';
}

export function deviceTimeZone(): string | undefined {
  return getCalendars()[0]?.timeZone ?? undefined;
}

export type TranslateParams = Record<string, string | number>;

export function translate(language: Language, key: TranslationKey, params?: TranslateParams): string {
  const template = DICTIONARIES[language][key] ?? en[key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    params[name] !== undefined ? String(params[name]) : match,
  );
}

/** Returns the active language, a typed translate function and the Intl locale. */
export function useT() {
  const preference = useSettingsStore((state) => state.language);
  const language: Language = preference === 'system' ? deviceLanguage() : preference;

  const t = useCallback(
    (key: TranslationKey, params?: TranslateParams) => translate(language, key, params),
    [language],
  );

  return { t, language, locale: INTL_LOCALE[language] };
}

/** Locale + time zone for the date formatters in utils/date.ts. */
export function useDateContext(): DateContext & { zoneLabel: string } {
  const { locale } = useT();
  const preference = useSettingsStore((state) => state.timeZone);

  return useMemo(() => {
    const timeZone = preference === 'UTC' ? 'UTC' : deviceTimeZone();
    return { locale, timeZone, zoneLabel: timeZone ?? 'local time' };
  }, [locale, preference]);
}

import { useEffect, useState } from 'react';
import { translations } from './i18n';
import type { Locale } from './i18n';

const storageKey = 'chess-locale';

// The page language: English unless the player picked Chinese before.
export function useLocale() {
  const [locale, setLocale] = useState<Locale>(() => (localStorage.getItem(storageKey) === 'zh' ? 'zh' : 'en'));
  useEffect(() => {
    localStorage.setItem(storageKey, locale);
    document.documentElement.lang = locale === 'zh' ? 'zh-Hans' : 'en';
    document.title = translations[locale].title;
  }, [locale]);
  return [locale, setLocale] as const;
}

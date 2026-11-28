import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { LanguageContext, type LanguageContextValue } from '@/i18n/languageContext';
import { translate, type TranslationParams } from '@/i18n/translate';
import type { Language, TranslationKey } from '@/i18n/translations';

const LANGUAGE_STORAGE_KEY = 'vgv_language';

interface LanguageProviderProps {
  children: ReactNode;
}

/**
 * Decide the starting language: the visitor's saved choice, otherwise Gujarati when their browser
 * is set to Gujarati, otherwise English. Never throws if storage is blocked.
 */
function detectInitialLanguage(): Language {
  try {
    const savedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (savedLanguage === 'en' || savedLanguage === 'gu') return savedLanguage;
  } catch {
    // Storage unavailable (private mode / blocked); fall through to the browser language.
  }
  return window.navigator.language.toLowerCase().startsWith('gu') ? 'gu' : 'en';
}

/**
 * Provide the English/Gujarati language choice to the whole app. Persists the choice, sets the
 * page's lang attribute (so screen readers, hyphenation and the Gujarati font rules apply), and
 * keeps the browser tab title and meta description in the chosen language.
 */
export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = translate(language, 'meta.title');
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', translate(language, 'meta.description'));
  }, [language]);

  const setLanguage = useCallback((nextLanguage: Language): void => {
    setLanguageState(nextLanguage);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // The choice still applies for this visit even if it cannot be saved.
    }
  }, []);

  const languageContextValue = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (translationKey: TranslationKey, params?: TranslationParams) =>
        translate(language, translationKey, params),
    }),
    [language, setLanguage]
  );

  return <LanguageContext.Provider value={languageContextValue}>{children}</LanguageContext.Provider>;
}

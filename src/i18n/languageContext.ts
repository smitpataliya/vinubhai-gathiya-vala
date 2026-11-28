import { createContext, useContext } from 'react';
import type { TranslationParams } from '@/i18n/translate';
import type { Language, TranslationKey } from '@/i18n/translations';

export interface LanguageContextValue {
  language: Language;
  setLanguage: (nextLanguage: Language) => void;
  /** Translate a UI string into the current language, replacing {placeholders} with params. */
  t: (translationKey: TranslationKey, params?: TranslationParams) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Access the current language, the language setter and the translate function.
 * Throws if used outside LanguageProvider so a missing provider is caught immediately.
 */
export function useLanguage(): LanguageContextValue {
  const languageContextValue = useContext(LanguageContext);
  if (!languageContextValue) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return languageContextValue;
}

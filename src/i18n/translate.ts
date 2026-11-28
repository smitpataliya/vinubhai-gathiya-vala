import { TRANSLATIONS, type Language, type TranslationKey } from '@/i18n/translations';

export type TranslationParams = Record<string, string | number>;

/**
 * Look up a UI string in the chosen language and replace {placeholder} tokens with the given values.
 * Missing placeholders are left untouched so a bug is visible instead of silently blank.
 */
export function translate(
  language: Language,
  translationKey: TranslationKey,
  params?: TranslationParams
): string {
  const translatedText = TRANSLATIONS[language][translationKey];
  if (!params) return translatedText;
  return translatedText.replace(/\{(\w+)\}/g, (placeholderMatch, paramName: string) =>
    paramName in params ? String(params[paramName]) : placeholderMatch
  );
}

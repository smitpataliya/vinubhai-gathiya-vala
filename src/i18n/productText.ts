import { translate } from '@/i18n/translate';
import { GUJARATI_PRODUCT_DESCRIPTIONS, type Language, type TranslationKey } from '@/i18n/translations';
import type { FarsanProduct } from '@/types/farsan';

/** Product name in the chosen language (the catalog already stores the Gujarati name). */
export function getLocalizedProductTitle(language: Language, farsanProduct: FarsanProduct): string {
  return language === 'gu' ? farsanProduct.gujaratiTitle : farsanProduct.title;
}

/** Product description in the chosen language, falling back to English if no translation exists. */
export function getLocalizedProductDescription(
  language: Language,
  farsanProduct: FarsanProduct
): string {
  if (language === 'gu') {
    return GUJARATI_PRODUCT_DESCRIPTIONS[farsanProduct.id] ?? farsanProduct.description;
  }
  return farsanProduct.description;
}

/** Collection / category name of a product in the chosen language. */
export function getLocalizedCollectionLabel(
  language: Language,
  farsanProduct: FarsanProduct
): string {
  return translate(language, `category.${farsanProduct.category}.full` as TranslationKey);
}

/**
 * True when the search text matches the product's English name, Gujarati name, collection or
 * description, so customers can search in either language.
 */
export function doesProductMatchSearch(
  farsanProduct: FarsanProduct,
  normalizedQuery: string
): boolean {
  return (
    farsanProduct.title.toLowerCase().includes(normalizedQuery) ||
    farsanProduct.gujaratiTitle.includes(normalizedQuery) ||
    farsanProduct.collectionLabel.toLowerCase().includes(normalizedQuery) ||
    farsanProduct.description.toLowerCase().includes(normalizedQuery) ||
    (GUJARATI_PRODUCT_DESCRIPTIONS[farsanProduct.id] ?? '').includes(normalizedQuery)
  );
}

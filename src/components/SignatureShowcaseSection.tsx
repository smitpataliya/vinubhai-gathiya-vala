import { useState } from 'react';
import {
  SIGNATURE_PRODUCTS,
  SIGNATURE_WEIGHTS,
  findProductById,
} from '@/data/farsanCatalog';
import { LazySignaturePouchCanvas } from '@/components/LazySignaturePouchCanvas';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useLanguage } from '@/i18n/languageContext';
import { getLocalizedProductTitle } from '@/i18n/productText';
import type { TranslationKey } from '@/i18n/translations';
import { formatProductPriceLabel } from '@/utils/pricing';
import { buildSingleProductWhatsAppUrl } from '@/utils/whatsappOrder';
import type { FarsanProduct, PacketWeight, SignatureKey } from '@/types/farsan';

interface SignatureShowcaseSectionProps {
  onAddToCart: (product: FarsanProduct, size: PacketWeight) => void;
}

const SIGNATURE_TABS: Array<{ key: SignatureKey; labelKey: TranslationKey }> = [
  { key: 'gathiya', labelKey: 'signature.tab.gathiya' },
  { key: 'tikha', labelKey: 'signature.tab.tikha' },
  { key: 'sev', labelKey: 'signature.tab.sev' },
  { key: 'kachori', labelKey: 'signature.tab.kachori' },
];

/**
 * Signature Spotlight section featuring an interactive 360-degree 3D pouch stage
 * with real product photo inset, packet weight selection, Add to Cart, and direct WhatsApp ordering
 * across both mobile and tablet/desktop viewports.
 */
export function SignatureShowcaseSection({ onAddToCart }: SignatureShowcaseSectionProps) {
  const [activeSignatureKey, setActiveSignatureKey] = useState<SignatureKey>('gathiya');
  const [selectedWeight, setSelectedWeight] = useState<PacketWeight>('250g');
  const [resetSignal, setResetSignal] = useState(0);
  const { language, t } = useLanguage();
  // Both layouts live in the DOM (one is display:none); mount only the matching 3D canvas
  // so a second WebGL context is never created for the hidden layout.
  const isDesktopViewport = useMediaQuery('(min-width: 768px)');

  const activeSpec = SIGNATURE_PRODUCTS[activeSignatureKey];
  const activeProduct = findProductById(activeSpec.productId);
  const activeProductTitle = activeProduct ? getLocalizedProductTitle(language, activeProduct) : '';
  const priceOnRequestLabel = t('common.priceOnRequest');

  /** Add the currently spotlighted product and selected weight to the shopping bag. */
  function handleAddSignature(): void {
    if (activeProduct) {
      onAddToCart(activeProduct, selectedWeight);
    }
  }

  return (
    <section
      id="signature-showcase"
      className="py-section-sm md:py-section-lg bg-primary text-on-primary md:bg-surface md:text-on-surface border-b border-outline-variant"
    >
      {/* Mobile Signature Spotlight (Contrasting Deep Maroon with 3D Model + Photo) */}
      <div className="md:hidden px-gutter-md flex flex-col gap-gutter-md">
        <span className="font-label text-label-md uppercase tracking-widest text-tertiary">
          {t('signature.eyebrow')}
        </span>
        <h2 className="font-display text-display-lg-mobile text-on-primary uppercase text-balance">
          {t(`signature.${activeSignatureKey}.headline` as TranslationKey)}
        </h2>

        <div className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar">
          {SIGNATURE_TABS.map((tabItem) => {
            const isTabActive = activeSignatureKey === tabItem.key;
            return (
              <button
                key={tabItem.key}
                type="button"
                onClick={() => setActiveSignatureKey(tabItem.key)}
                className={
                  isTabActive
                    ? 'shrink-0 px-gutter-md py-1.5 rounded-full bg-tertiary text-on-tertiary font-label text-label-md'
                    : 'shrink-0 px-gutter-md py-1.5 rounded-full border border-on-primary/35 text-on-primary font-label text-label-md'
                }
              >
                {t(tabItem.labelKey)}
              </button>
            );
          })}
        </div>

        <div className="relative bg-surface-container-low/10 border border-on-primary/20 rounded-lg h-[310px] overflow-hidden">
          {activeProduct && !isDesktopViewport && (
            <>
              <LazySignaturePouchCanvas
                product={activeProduct}
                canvasId="mobile-signature-3d-canvas"
                resetSignal={resetSignal}
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-dark-brown/75 text-soft-ivory font-label text-[11px] uppercase tracking-wider pointer-events-none">
                {t('signature.drag360')}
              </span>
              <div className="absolute bottom-3 right-3 w-20 h-20 rounded-lg overflow-hidden border-2 border-tertiary shadow-lg pointer-events-none">
                <img
                  src={activeProduct.imageUrl}
                  alt={activeProductTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            </>
          )}
        </div>

        <p className="font-body text-body-md text-on-primary/90 text-pretty">
          {t(`signature.${activeSignatureKey}.description` as TranslationKey)}
        </p>

        <div className="flex items-center gap-gutter-sm">
          {SIGNATURE_WEIGHTS.map((weightOption) => {
            const isWeightSelected = selectedWeight === weightOption;
            return (
              <button
                key={weightOption}
                type="button"
                onClick={() => setSelectedWeight(weightOption)}
                className={
                  isWeightSelected
                    ? 'm-size px-gutter-md py-2 rounded-full bg-tertiary text-on-tertiary font-label text-label-md'
                    : 'm-size px-gutter-md py-2 rounded-full border border-on-primary/40 text-on-primary font-label text-label-md'
                }
              >
                {weightOption}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-gutter-sm border-t border-on-primary/20">
          <span className="font-title text-title-md text-on-primary">
            {formatProductPriceLabel(activeProduct, selectedWeight, priceOnRequestLabel)}
          </span>
          <div className="flex items-center gap-2">
            {activeProduct && (
              <a
                href={buildSingleProductWhatsAppUrl(activeProduct, selectedWeight)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-full border border-tertiary text-tertiary font-label text-label-md uppercase"
              >
                {t('common.whatsapp')}
              </a>
            )}
            <button
              type="button"
              onClick={handleAddSignature}
              className="px-gutter-lg py-2.5 rounded-full bg-tertiary text-on-tertiary font-label text-label-lg uppercase"
            >
              {t('common.addToCart')}
            </button>
          </div>
        </div>
      </div>

      {/* Tablet & Desktop Interactive 3D Giant Product Showcase */}
      <div className="hidden md:block max-w-[1280px] mx-auto px-page-margin">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-xl">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-primary">
              {t('signature.eyebrow')}
            </span>
            <h2 className="font-display text-display-md text-on-surface uppercase mt-1">
              {t('signature.title')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label={t('signature.groupAria')}>
            {SIGNATURE_TABS.map((tabItem) => {
              const isTabActive = activeSignatureKey === tabItem.key;
              return (
                <button
                  key={tabItem.key}
                  type="button"
                  aria-pressed={isTabActive}
                  onClick={() => setActiveSignatureKey(tabItem.key)}
                  className={
                    isTabActive
                      ? 'sig-tab px-gutter-md py-2 rounded-full bg-primary text-on-primary font-label text-label-md'
                      : 'sig-tab px-gutter-md py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container'
                  }
                >
                  {t(tabItem.labelKey)}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="signature-panel"
          className={`${activeSpec.panelSurfaceClass} rounded-xl border border-outline-variant p-gutter-xl lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center transition-colors duration-surface-enter`}
        >
          <div className="lg:col-span-6 relative flex items-center justify-center h-[380px] lg:h-[430px]">
            {activeProduct && isDesktopViewport && (
              <>
                <LazySignaturePouchCanvas
                  product={activeProduct}
                  canvasId="signature-3d-canvas"
                  resetSignal={resetSignal}
                />
                <div className="absolute top-2 left-2 z-20 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container-low/95 border border-outline-variant font-label text-[11px] uppercase tracking-wider text-on-surface shadow-sm pointer-events-none">
                    <span className="material-symbols-outlined text-[14px] text-primary" aria-hidden="true">
                      360
                    </span>
                    {t('signature.drag360Inspect')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setResetSignal((previousValue) => previousValue + 1)}
                    className="px-2.5 py-1 rounded-full bg-surface-container-low/95 border border-outline-variant font-label text-[11px] uppercase text-primary hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    {t('common.reset')}
                  </button>
                </div>
                <div className="hidden sm:block absolute bottom-2 right-2 w-40 rounded-lg overflow-hidden border-4 border-surface-container-low shadow-[0_16px_32px_rgba(53,35,28,0.16)] z-20">
                  <img
                    src={activeProduct.imageUrl}
                    alt={t('signature.photoAlt', { title: activeProductTitle })}
                    className="w-full h-32 object-cover"
                  />
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <span
              id="sig-badge"
              className="inline-flex self-start px-gutter-md py-1 rounded-full bg-primary text-on-primary font-label text-label-md uppercase tracking-wider"
            >
              {t(`signature.${activeSignatureKey}.badge` as TranslationKey)}
            </span>
            <h3
              id="sig-headline"
              className="font-display text-display-md lg:text-display-lg text-on-surface text-balance uppercase"
            >
              {t(`signature.${activeSignatureKey}.headline` as TranslationKey)}
            </h3>
            <p id="sig-desc" className="font-body text-body-lg text-on-surface-variant text-pretty">
              {t(`signature.${activeSignatureKey}.description` as TranslationKey)}
            </p>

            <div className="flex flex-col gap-gutter-xs pt-gutter-sm">
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                {t('signature.selectWeight')}
              </span>
              <div className="flex items-center gap-gutter-sm">
                {SIGNATURE_WEIGHTS.map((weightOption) => {
                  const isWeightSelected = selectedWeight === weightOption;
                  return (
                    <button
                      key={weightOption}
                      type="button"
                      onClick={() => setSelectedWeight(weightOption)}
                      className={
                        isWeightSelected
                          ? 'sig-weight px-gutter-md py-2 rounded-full bg-primary text-on-primary font-label text-label-md'
                          : 'sig-weight px-gutter-md py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container'
                      }
                    >
                      {weightOption}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md py-gutter-md border-y border-outline-variant">
              <div>
                <span className="font-label text-label-md uppercase text-on-surface-variant block">
                  {t('signature.price')}
                </span>
                <span className="font-title text-title-lg text-on-surface tabular-nums">
                  {formatProductPriceLabel(activeProduct, selectedWeight, priceOnRequestLabel)}
                </span>
              </div>
              {activeSpec.ingredientsText && (
                <div>
                  <span className="font-label text-label-md uppercase text-on-surface-variant block">
                    {t('signature.ingredients')}
                  </span>
                  <span id="sig-ingredients" className="font-body text-body-sm text-on-surface-variant">
                    {activeSpec.ingredientsText}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                id="sig-add-btn"
                type="button"
                onClick={handleAddSignature}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:scale-[1.02] transition-transform"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  shopping_bag
                </span>
                <span>{t('common.addToCart')}</span>
              </button>

              {activeProduct && (
                <a
                  href={buildSingleProductWhatsAppUrl(activeProduct, selectedWeight)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3.5 rounded-full border border-primary text-primary bg-surface-container-low font-label text-label-lg uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors"
                >
                  <span>{t('signature.orderWhatsApp')}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Suspense, lazy, useState, type ComponentType } from 'react';
import { HERO_CAROUSEL_PRODUCT_IDS, findProductById } from '@/data/farsanCatalog';
import { HeroPhotoCarousel } from '@/components/HeroPhotoCarousel';
import { useLanguage } from '@/i18n/languageContext';
import { getLocalizedCollectionLabel, getLocalizedProductTitle } from '@/i18n/productText';
import { isWebGLAvailable } from '@/three/webglSupport';
import type { FarsanProduct, PacketWeight } from '@/types/farsan';

interface HeroStageProps {
  products: FarsanProduct[];
  activeIndex: number;
  onSelectIndex: (nextIndex: number) => void;
  onWebGLUnavailable?: () => void;
}

// The 3D stage (and three.js with it) loads after first paint. If the chunk fails to download,
// the swipeable photo carousel is used instead so the hero is never empty.
const HeroCarouselCanvasChunk = lazy(
  (): Promise<{ default: ComponentType<HeroStageProps> }> =>
    import('@/components/HeroCarouselCanvas')
      .then((loadedModule) => ({ default: loadedModule.HeroCarouselCanvas }))
      .catch(() => ({ default: HeroPhotoCarousel }))
);

interface HeroSectionProps {
  onQuickViewProduct: (productId: string) => void;
  onAddToCart: (product: FarsanProduct, size: PacketWeight) => void;
}

const HERO_POUCH_PRODUCTS: FarsanProduct[] = HERO_CAROUSEL_PRODUCT_IDS.map((productId) =>
  findProductById(productId)
).filter((productItem): productItem is FarsanProduct => productItem !== undefined);

/**
 * Immersive 3D WebGL elliptical product carousel hero section.
 * Supports left/right swipe, pointer drag, trackpad horizontal scroll, keyboard arrows,
 * pagination dots, and instant Quick View / Add to Cart for the active 3D model.
 */
export function HeroSection({ onQuickViewProduct, onAddToCart }: HeroSectionProps) {
  const { language, t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isWebGLUsable, setIsWebGLUsable] = useState<boolean>(isWebGLAvailable);
  const activeProduct = HERO_POUCH_PRODUCTS[activeIndex] ?? HERO_POUCH_PRODUCTS[0];
  const activeProductTitle = getLocalizedProductTitle(language, activeProduct);

  /** Cycle to the previous snack pouch in the 3D carousel. */
  function handlePreviousPouch(): void {
    setActiveIndex(
      (previousIndex) =>
        (previousIndex - 1 + HERO_POUCH_PRODUCTS.length) % HERO_POUCH_PRODUCTS.length
    );
  }

  /** Cycle to the next snack pouch in the 3D carousel. */
  function handleNextPouch(): void {
    setActiveIndex((previousIndex) => (previousIndex + 1) % HERO_POUCH_PRODUCTS.length);
  }

  /** Support left and right arrow keys to scroll the 3D models cleanly. */
  function handleStageKeyDown(event: React.KeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePreviousPouch();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNextPouch();
    }
  }

  return (
    <section id="hero" className="relative overflow-hidden bg-surface border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin pt-gutter-md md:pt-gutter-lg pb-gutter-xl flex flex-col items-center">
        {/* Editorial Top Headline: below 3D stage on mobile, above 3D stage on tablet/desktop */}
        <div className="order-2 md:order-1 text-center max-w-3xl mx-auto z-20 pt-gutter-md md:pt-0 mb-gutter-sm flex flex-col items-center">
          <span className="md:hidden font-gujarati text-label-md text-primary mb-gutter-sm">
            {t('hero.mobileTag')}
          </span>

          <div className="hidden md:inline-flex items-center gap-gutter-sm px-gutter-md py-1 rounded-full bg-surface-container-low border border-outline-variant mb-gutter-sm">
            <span className="w-2 h-2 rounded-full bg-secondary" />
            <span className="font-label text-label-md uppercase tracking-widest text-primary">
              {t('hero.pillLocation')}
            </span>
            <span className="font-gujarati text-body-sm text-on-surface-variant">
              {t('hero.pillTag')}
            </span>
          </div>

          <h1 className="font-display text-display-xl-mobile md:text-[48px] md:leading-[54px] lg:text-display-xl text-on-surface text-balance uppercase tracking-tight mb-gutter-sm md:mb-gutter-xs">
            {t('hero.headline')}
          </h1>

          <p className="md:hidden font-body text-body-md text-on-surface-variant text-pretty max-w-xs">
            {t('hero.subMobile')}
          </p>
          <p className="hidden md:block font-body text-body-md text-on-surface-variant max-w-xl mx-auto text-pretty">
            {t('hero.subDesktop')}
          </p>
        </div>

        {/* Real-Time 3D WebGL Elliptical Carousel Stage */}
        <div
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
          aria-roledescription="carousel"
          aria-label={t('hero.carouselAria')}
          className="order-1 md:order-2 relative w-full h-[380px] md:h-[490px] lg:h-[550px] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
        >
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low/90 border border-outline-variant/80 text-on-surface-variant font-label text-[11px] uppercase tracking-wider shadow-sm">
            <span className="material-symbols-outlined text-[14px] text-primary" aria-hidden="true">
              swipe
            </span>
            <span>{t('hero.swipeHint')}</span>
          </div>

          {isWebGLUsable ? (
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center pb-16">
                  <img
                    src={activeProduct.imageUrl}
                    alt={activeProductTitle}
                    className="h-[62%] aspect-square object-cover rounded-xl border border-outline-variant shadow-[0_14px_32px_rgba(53,35,28,0.14)]"
                  />
                </div>
              }
            >
              <HeroCarouselCanvasChunk
                products={HERO_POUCH_PRODUCTS}
                activeIndex={activeIndex}
                onSelectIndex={setActiveIndex}
                onWebGLUnavailable={() => setIsWebGLUsable(false)}
              />
            </Suspense>
          ) : (
            <HeroPhotoCarousel
              products={HERO_POUCH_PRODUCTS}
              activeIndex={activeIndex}
              onSelectIndex={setActiveIndex}
            />
          )}

          <button
            type="button"
            id="carousel-prev-btn"
            aria-label={t('hero.prevAria')}
            onClick={handlePreviousPouch}
            className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-surface-container-low border border-outline-variant text-on-surface flex items-center justify-center shadow-[0_8px_24px_rgba(53,35,28,0.12)] hover:bg-primary hover:text-on-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] md:text-[24px] md:hidden">
              chevron_left
            </span>
            <span className="material-symbols-outlined hidden md:inline">arrow_back</span>
          </button>

          <button
            type="button"
            id="carousel-next-btn"
            aria-label={t('hero.nextAria')}
            onClick={handleNextPouch}
            className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-surface-container-low border border-outline-variant text-on-surface flex items-center justify-center shadow-[0_8px_24px_rgba(53,35,28,0.12)] hover:bg-primary hover:text-on-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] md:text-[24px] md:hidden">
              chevron_right
            </span>
            <span className="material-symbols-outlined hidden md:inline">arrow_forward</span>
          </button>

          {/* Mobile compact active packet pill with quick actions */}
          <div className="md:hidden absolute bottom-2 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-sm">
            <div className="bg-surface-container-low border border-outline-variant rounded-full px-3 py-1.5 flex items-center justify-between gap-2 shadow-sm">
              <button
                type="button"
                onClick={() => onQuickViewProduct(activeProduct.id)}
                className="flex items-center gap-2 min-w-0 text-left"
              >
                <img
                  src={activeProduct.imageUrl}
                  alt={activeProductTitle}
                  className="w-7 h-7 rounded-full object-cover border border-outline-variant shrink-0"
                />
                <span id="m-active-label" className="font-label text-label-md text-on-surface truncate">
                  {activeProductTitle}
                </span>
              </button>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onQuickViewProduct(activeProduct.id)}
                  className="px-2.5 py-1 rounded-full border border-outline-variant bg-surface font-label text-[11px] text-on-surface"
                >
                  {t('common.view3d')}
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCart(activeProduct, '250g')}
                  className="px-3 py-1 rounded-full bg-primary text-on-primary font-label text-[11px] uppercase"
                >
                  {t('hero.add250')}
                </button>
              </div>
            </div>
          </div>

          {/* Tablet & Desktop Active 3D Pouch Info Pill */}
          <div className="hidden md:block absolute bottom-2 left-1/2 -translate-x-1/2 z-20 w-full max-w-2xl px-gutter-md">
            <div className="bg-surface-container-low border border-outline-variant rounded-full px-gutter-lg py-2.5 flex flex-wrap items-center justify-between gap-gutter-md shadow-[0_14px_32px_rgba(53,35,28,0.12)]">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <img
                  src={activeProduct.imageUrl}
                  alt={activeProductTitle}
                  className="w-10 h-10 rounded-full object-cover border border-outline-variant shrink-0"
                />
                <div className="min-w-0">
                  <p
                    id="hero-active-title"
                    className="font-headline text-title-md text-on-surface leading-tight truncate"
                  >
                    {activeProductTitle}
                  </p>
                  <p id="hero-active-sub" className="font-body text-body-sm text-on-surface-variant truncate">
                    {getLocalizedCollectionLabel(language, activeProduct)} •{' '}
                    {activeProduct.availableWeights.join(' / ')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-gutter-xs shrink-0">
                <button
                  type="button"
                  id="hero-inspect-btn"
                  onClick={() => onQuickViewProduct(activeProduct.id)}
                  className="px-gutter-md py-1.5 rounded-full border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-container"
                >
                  {t('hero.inspect3d')}
                </button>
                <button
                  type="button"
                  id="hero-add-btn"
                  onClick={() => onAddToCart(activeProduct, '250g')}
                  className="px-gutter-md py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md hover:scale-[1.02] transition-transform"
                >
                  {t('hero.add250ToCart')}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive 3D Carousel Pagination Dots */}
        <div
          id="hero-carousel-dots"
          className="order-2 md:order-2 flex items-center justify-center gap-1.5 mt-gutter-sm z-20"
          role="group"
          aria-label={t('hero.selectAria')}
        >
          {HERO_POUCH_PRODUCTS.map((productItem, productIndex) => {
            const isDotActive = productIndex === activeIndex;
            return (
              <button
                key={productItem.id}
                type="button"
                aria-current={isDotActive}
                aria-label={t('hero.focusAria', {
                  title: getLocalizedProductTitle(language, productItem),
                })}
                onClick={() => setActiveIndex(productIndex)}
                className={
                  isDotActive
                    ? 'h-2.5 w-7 rounded-full bg-primary transition-all duration-state-change'
                    : 'h-2.5 w-2.5 rounded-full bg-outline-variant hover:bg-secondary transition-all duration-state-change'
                }
              />
            );
          })}
        </div>

        {/* CTAs + Scroll Indicator */}
        <div className="order-3 flex flex-col items-center w-full">
          <div className="flex flex-wrap items-center justify-center gap-gutter-md mt-gutter-sm md:mt-gutter-md mb-gutter-sm md:mb-gutter-lg z-20">
            <a
              href="#explore-farsan"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider transition-transform duration-state-change ease-state-change hover:scale-[1.03] active:scale-[0.98] shadow-[0_10px_24px_rgba(120,31,43,0.22)] md:shadow-[0_14px_28px_rgba(120,31,43,0.22)]"
            >
              <span className="md:hidden">{t('hero.exploreMobile')}</span>
              <span className="hidden md:inline">{t('hero.exploreDesktop')}</span>
            </a>

            <a
              href="#best-sellers"
              className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-secondary text-on-secondary font-label text-label-lg uppercase tracking-wider transition-transform duration-state-change ease-state-change hover:scale-[1.03] active:scale-[0.98]"
            >
              <span>{t('hero.shopNow')}</span>
            </a>
          </div>

          <div className="flex flex-col items-center justify-center gap-1 pt-gutter-xs md:pt-0">
            <span className="hidden md:inline font-label text-label-md uppercase tracking-widest text-on-surface-variant">
              {t('hero.scrollHint')}
            </span>
            <span className="material-symbols-outlined text-primary scroll-indicator">
              keyboard_arrow_down
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

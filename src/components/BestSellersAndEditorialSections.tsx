import { useRef, useState } from 'react';
import {
  BEST_SELLER_PRODUCT_IDS,
  BRAND_INFO,
  EDITORIAL_IMAGES,
  TESTIMONIAL_PLACEHOLDERS,
  findProductById,
} from '@/data/farsanCatalog';
import { ORDER_CONTACT } from '@/utils/whatsappOrder';
import type { FarsanProduct, PacketWeight } from '@/types/farsan';

interface BestSellersSectionProps {
  onAddToCart: (product: FarsanProduct, size: PacketWeight) => void;
  onQuickViewProduct: (productId: string) => void;
}

const BEST_SELLER_PRODUCTS: FarsanProduct[] = BEST_SELLER_PRODUCT_IDS.map((productId) =>
  findProductById(productId)
).filter((productItem): productItem is FarsanProduct => productItem !== undefined);

const BEST_SELLER_WEIGHTS: PacketWeight[] = ['250g', '500g'];

const MD_CARD_TONE_CLASSES: Record<string, string> = {
  'bg-tertiary-container': 'md:bg-tertiary-container',
  'bg-secondary-container': 'md:bg-secondary-container',
  'bg-surface-container': 'md:bg-surface-container',
  'bg-primary-container': 'md:bg-primary-container',
};

/**
 * Crowd Favourites horizontal snap-scroll carousel with interactive per-card weight selectors,
 * pointer drag-to-scroll left/right, touch swipe, and scroll buttons on tablet and desktop.
 */
export function BestSellersSection({
  onAddToCart,
  onQuickViewProduct,
}: BestSellersSectionProps) {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({ isDragging: false, startX: 0, startScrollLeft: 0 });
  const [selectedSizesByProduct, setSelectedSizesByProduct] = useState<
    Record<string, PacketWeight>
  >({});

  /** Smoothly scroll the best-sellers track horizontally. */
  function scrollCarouselBy(offsetPx: number): void {
    carouselRef.current?.scrollBy({ left: offsetPx, behavior: 'smooth' });
  }

  /** Begin pointer drag horizontal scroll on desktop/trackpad. */
  function handleTrackPointerDown(event: React.PointerEvent<HTMLDivElement>): void {
    if (event.pointerType === 'touch' || !carouselRef.current) return;
    const targetElement = event.target as HTMLElement;
    if (targetElement.closest('button')) return;

    dragStateRef.current = {
      isDragging: true,
      startX: event.clientX,
      startScrollLeft: carouselRef.current.scrollLeft,
    };
  }

  /** Scroll the horizontal carousel track as the user drags left or right. */
  function handleTrackPointerMove(event: React.PointerEvent<HTMLDivElement>): void {
    if (!dragStateRef.current.isDragging || !carouselRef.current) return;
    const deltaX = event.clientX - dragStateRef.current.startX;
    carouselRef.current.scrollLeft = dragStateRef.current.startScrollLeft - deltaX;
  }

  /** End pointer drag scrolling cleanly. */
  function handleTrackPointerUp(): void {
    dragStateRef.current.isDragging = false;
  }

  /** Update the selected packet weight for a specific best-seller card. */
  function handleSelectCardWeight(productId: string, weight: PacketWeight): void {
    setSelectedSizesByProduct((previousMap) => ({
      ...previousMap,
      [productId]: weight,
    }));
  }

  return (
    <section
      id="best-sellers"
      className="py-section-sm md:py-section-lg bg-surface md:bg-surface-container-low border-b border-outline-variant"
    >
      <div className="max-w-[1280px] mx-auto md:px-page-margin">
        <div className="px-gutter-md md:px-0 flex items-end justify-between gap-gutter-md mb-gutter-md md:mb-gutter-xl">
          <div>
            <h2 className="font-display text-display-md-mobile md:text-display-lg text-on-surface uppercase">
              THE CROWD FAVOURITES
            </h2>
          </div>

          <div className="hidden md:flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => scrollCarouselBy(-340)}
              aria-label="Scroll best sellers left"
              className="w-11 h-11 rounded-full bg-surface border border-outline-variant flex items-center justify-center hover:bg-surface-container"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <button
              type="button"
              onClick={() => scrollCarouselBy(340)}
              aria-label="Scroll best sellers right"
              className="w-11 h-11 rounded-full bg-surface border border-outline-variant flex items-center justify-center hover:bg-surface-container"
            >
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          id="bestseller-carousel"
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerLeave={handleTrackPointerUp}
          className="flex gap-gutter-md md:gap-gutter-lg overflow-x-auto no-scrollbar md:scrollbar-auto px-gutter-md md:px-0 pb-gutter-sm md:pb-gutter-md snap-x snap-mandatory scroll-smooth cursor-grab active:cursor-grabbing"
        >
          {BEST_SELLER_PRODUCTS.map((productItem) => {
            const chosenWeight = selectedSizesByProduct[productItem.id] ?? '250g';
            return (
              <div
                key={productItem.id}
                className="min-w-[230px] md:min-w-[280px] lg:min-w-[300px] snap-start bg-surface-container-low md:bg-surface border border-outline-variant rounded-lg md:rounded-xl p-gutter-md md:p-gutter-lg flex flex-col justify-between gap-gutter-sm md:gap-gutter-md group transition-transform duration-card-hover hover:-translate-y-1 shadow-[0_10px_24px_rgba(53,35,28,0.06)]"
              >
                <button
                  type="button"
                  onClick={() => onQuickViewProduct(productItem.id)}
                  aria-label={`Inspect 3D model for ${productItem.title}`}
                  className={`relative ${MD_CARD_TONE_CLASSES[productItem.cardContainerTone] ?? ''} rounded-[10px] md:rounded-lg md:p-3 overflow-hidden flex justify-center w-full`}
                >
                  <img
                    src={productItem.imageUrl}
                    alt={productItem.title}
                    className="w-full h-40 md:h-48 object-cover rounded-md transition-transform duration-card-hover group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-surface-container-low/95 border border-outline-variant font-label text-[10px] uppercase text-primary shadow-sm">
                    3D
                  </span>
                </button>

                <div>
                  <h3 className="font-headline text-title-md md:text-headline-md text-on-surface md:mb-1 whitespace-nowrap">
                    {productItem.title}
                  </h3>
                  <p className="font-title text-body-sm md:text-title-md text-primary font-bold tabular-nums mb-2 md:mb-gutter-sm">
                    {BRAND_INFO.pricePlaceholder}
                  </p>
                  <div className="flex items-center gap-2 mb-gutter-sm md:mb-gutter-md">
                    {BEST_SELLER_WEIGHTS.map((weightOption) => {
                      const isActiveWeight = chosenWeight === weightOption;
                      return (
                        <button
                          key={weightOption}
                          type="button"
                          onClick={() => handleSelectCardWeight(productItem.id, weightOption)}
                          className={
                            isActiveWeight
                              ? 'px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-label-md'
                              : 'px-2.5 py-1 rounded-full border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container'
                          }
                        >
                          {weightOption}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToCart(productItem, chosenWeight)}
                    className="w-full py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md uppercase hover:scale-[1.01] transition-transform"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Atmospheric full-bleed Gujarati tea-time experience banner.
 */
export function TeaTimeBannerSection() {
  return (
    <section className="relative overflow-hidden border-b border-outline-variant">
      <div className="relative h-80 md:h-[440px] lg:h-[520px] w-full">
        <img
          src={EDITORIAL_IMAGES.teaTimeMobile}
          alt="Traditional Gujarati chai with crispy gathiya and sev"
          className="md:hidden w-full h-full object-cover"
        />
        <img
          src={EDITORIAL_IMAGES.teaTimeDesktop}
          alt="Traditional Gujarati tea-time scene with masala chai, crispy gathiya, and sev"
          className="hidden md:block w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-dark-brown/95 via-dark-brown/65 to-transparent md:from-dark-brown/85 md:via-dark-brown/40 flex items-end p-gutter-md md:p-0">
          <div className="max-w-[1280px] w-full mx-auto md:px-page-margin md:pb-section-sm">
            <span className="font-gujarati text-tertiary text-body-sm md:text-title-md block mb-1 md:mb-gutter-xs">
              ચા અને ગાંઠિયાનો સંગાથ
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-lg text-soft-ivory uppercase max-w-3xl text-balance">
              CHAI, FARSHAN &amp; A LITTLE HAPPINESS.
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Customer Testimonials section featuring verified-layout placeholder review cards.
 */
export function TestimonialsSection() {
  return (
    <section className="py-section-sm md:py-section-lg bg-surface-container-low md:bg-surface border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin">
        <div className="md:text-center max-w-xl md:mx-auto mb-gutter-md md:mb-gutter-xl">
          <h2 className="font-display text-display-md-mobile md:text-display-lg text-on-surface uppercase">
            LOVED BY FARSHAN LOVERS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm md:gap-gutter-lg items-stretch">
          {TESTIMONIAL_PLACEHOLDERS.map((reviewItem) => {
            const visibilityClass =
              'hideOnMobile' in reviewItem && reviewItem.hideOnMobile
                ? 'hidden md:flex'
                : 'flex';
            return (
              <article
                key={reviewItem.id}
                className={`${visibilityClass} bg-surface md:bg-surface-container-low border border-outline-variant rounded-lg md:rounded-xl p-gutter-md md:p-gutter-xl flex-col justify-between gap-gutter-sm md:gap-gutter-md`}
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-tertiary mb-2 md:mb-gutter-md"
                    aria-label="Star rating placeholder"
                  >
                    {[0, 1, 2, 3, 4].map((starIndex) => (
                      <span
                        key={starIndex}
                        className="material-symbols-outlined text-[16px] md:text-[18px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="md:hidden font-body text-body-sm text-on-surface-variant mb-2">
                    {reviewItem.mobileQuote}
                  </p>
                  <p className="hidden md:block font-body text-body-md text-on-surface-variant">
                    {reviewItem.desktopQuote}
                  </p>
                </div>
                <p className="font-title text-body-sm md:text-title-md text-on-surface font-bold md:pt-gutter-sm md:border-t md:border-outline-variant">
                  {reviewItem.author}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Editorial Call-To-Action banner with three fanned real product cards and direct WhatsApp ordering.
 */
export function CtaBannerSection() {
  const vanelaProduct = findProductById('vanela-gathiya');
  const traditionalProduct = findProductById('gathiya');
  const chavanuProduct = findProductById('chavanu');

  return (
    <section className="py-section-sm md:py-section-lg bg-tertiary-container border-b border-outline-variant overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md text-center lg:text-left items-center lg:items-start">
          <h2 className="font-display text-display-md-mobile md:text-display-lg text-on-tertiary-container uppercase text-balance">
            YOUR FAVOURITE FARSHAN IS JUST A CLICK AWAY.
          </h2>
          <p className="font-body text-body-md md:text-body-lg text-on-surface-variant max-w-xl">
            Order directly on WhatsApp ({ORDER_CONTACT.displayPhone}) for fresh Jamnagar farsan
            delivery or store pickup.
          </p>
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-gutter-sm pt-gutter-sm">
            <a
              href="#explore-farsan"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-4 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:scale-[1.02] transition-transform"
            >
              <span>EXPLORE ALL PRODUCTS</span>
            </a>
            <a
              href={ORDER_CONTACT.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-4 rounded-full bg-surface-container-low border border-primary text-primary font-label text-label-lg uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors"
            >
              <span>WhatsApp {ORDER_CONTACT.rawNumber}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center gap-gutter-sm md:gap-gutter-md pt-gutter-sm lg:pt-0">
          {vanelaProduct && (
            <img
              src={vanelaProduct.imageUrl}
              alt={vanelaProduct.title}
              className="w-24 h-28 sm:w-32 sm:h-36 md:w-36 md:h-40 object-cover rounded-xl border-4 border-surface-container-low packet-3d-shadow -rotate-6"
            />
          )}
          {traditionalProduct && (
            <img
              src={traditionalProduct.imageUrl}
              alt={traditionalProduct.title}
              className="w-28 h-32 sm:w-40 sm:h-44 md:w-44 md:h-48 object-cover rounded-xl border-4 border-surface-container-low packet-3d-shadow z-10 -translate-y-4"
            />
          )}
          {chavanuProduct && (
            <img
              src={chavanuProduct.imageUrl}
              alt={chavanuProduct.title}
              className="w-24 h-28 sm:w-32 sm:h-36 md:w-36 md:h-40 object-cover rounded-xl border-4 border-surface-container-low packet-3d-shadow rotate-6"
            />
          )}
        </div>
      </div>
    </section>
  );
}

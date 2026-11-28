import { useEffect, useRef } from 'react';
import { useLanguage } from '@/i18n/languageContext';
import { getLocalizedProductTitle } from '@/i18n/productText';
import type { FarsanProduct } from '@/types/farsan';

interface HeroPhotoCarouselProps {
  products: FarsanProduct[];
  activeIndex: number;
  onSelectIndex: (nextIndex: number) => void;
  /** Accepted so this component is interchangeable with the WebGL carousel; never called here. */
  onWebGLUnavailable?: () => void;
}

const SCROLL_SETTLE_DELAY_MS = 120;
const CENTERING_TOLERANCE_PX = 8;

/**
 * Swipeable photo carousel used when WebGL is unavailable, fails, or the 3D chunk cannot load.
 * Uses native CSS scroll-snap so left/right touch swipe, trackpad and keyboard scrolling work with
 * no JavaScript physics. Keeps `activeIndex` in sync: scrolling selects the centred product after it
 * settles, and an externally changed index (buttons, dots) scrolls its slide to the centre.
 */
export function HeroPhotoCarousel({ products, activeIndex, onSelectIndex }: HeroPhotoCarouselProps) {
  const { language, t } = useLanguage();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const settleTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const trackElement = trackRef.current;
    const slideElement = trackElement?.children[activeIndex] as HTMLElement | undefined;
    if (!trackElement || !slideElement) return;

    const targetScrollLeft =
      slideElement.offsetLeft - (trackElement.clientWidth - slideElement.clientWidth) / 2;
    if (Math.abs(trackElement.scrollLeft - targetScrollLeft) > CENTERING_TOLERANCE_PX) {
      trackElement.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
    }
  }, [activeIndex]);

  useEffect(() => () => window.clearTimeout(settleTimeoutRef.current), []);

  /** After scrolling settles, select the slide whose centre is closest to the track centre. */
  function handleTrackScroll(): void {
    window.clearTimeout(settleTimeoutRef.current);
    settleTimeoutRef.current = window.setTimeout(() => {
      const trackElement = trackRef.current;
      if (!trackElement) return;
      const trackCenter = trackElement.scrollLeft + trackElement.clientWidth / 2;
      let closestIndex = 0;
      let closestDistance = Number.POSITIVE_INFINITY;
      Array.from(trackElement.children).forEach((slideNode, slideIndex) => {
        const slideElement = slideNode as HTMLElement;
        const slideCenter = slideElement.offsetLeft + slideElement.clientWidth / 2;
        const distanceToCenter = Math.abs(slideCenter - trackCenter);
        if (distanceToCenter < closestDistance) {
          closestDistance = distanceToCenter;
          closestIndex = slideIndex;
        }
      });
      if (closestIndex !== activeIndex) onSelectIndex(closestIndex);
    }, SCROLL_SETTLE_DELAY_MS);
  }

  return (
    <div
      ref={trackRef}
      onScroll={handleTrackScroll}
      className="w-full h-full flex items-center gap-gutter-md overflow-x-auto no-scrollbar snap-x snap-mandatory px-[19%] md:px-[33%] pb-14 md:pb-16"
    >
      {products.map((productItem, productIndex) => (
        <figure
          key={productItem.id}
          aria-label={t('hero.photoSlideAria', {
            index: productIndex + 1,
            total: products.length,
            title: getLocalizedProductTitle(language, productItem),
          })}
          className={`shrink-0 snap-center w-[62%] md:w-[34%] transition-transform duration-300 ${
            productIndex === activeIndex ? 'scale-100' : 'scale-90 opacity-80'
          }`}
        >
          <img
            src={productItem.imageUrl}
            alt={getLocalizedProductTitle(language, productItem)}
            loading={productIndex === 0 ? 'eager' : 'lazy'}
            draggable={false}
            className="w-full aspect-square object-cover rounded-xl border border-outline-variant shadow-[0_14px_32px_rgba(53,35,28,0.14)]"
          />
        </figure>
      ))}
    </div>
  );
}

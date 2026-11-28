import { useEffect, useRef, useState } from 'react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { BRAND_INFO, FARSAN_PRODUCTS } from '@/data/farsanCatalog';
import { useModalAccessibility } from '@/hooks/useModalAccessibility';
import { useLanguage } from '@/i18n/languageContext';
import { doesProductMatchSearch, getLocalizedProductTitle } from '@/i18n/productText';
import type { TranslationKey } from '@/i18n/translations';
import { ORDER_CONTACT } from '@/utils/whatsappOrder';
import type { FarsanProduct } from '@/types/farsan';

interface SiteHeaderProps {
  totalCartCount: number;
  searchQuery: string;
  onSearchQueryChange: (nextQuery: string) => void;
  onOpenCart: () => void;
  onQuickViewProduct: (productId: string) => void;
}

const NAVIGATION_LINKS: Array<{ href: string; labelKey: TranslationKey; isPrimary: boolean }> = [
  { href: '#hero', labelKey: 'nav.home', isPrimary: true },
  { href: '#explore-farsan', labelKey: 'nav.products', isPrimary: false },
  { href: '#brand-story', labelKey: 'nav.story', isPrimary: false },
  { href: '#quality-freshness', labelKey: 'nav.quality', isPrimary: false },
  { href: '#contact-footer', labelKey: 'nav.contact', isPrimary: false },
];

/**
 * Sticky editorial header featuring desktop navigation, tablet/desktop search drawer,
 * live shopping bag badge, ORDER NOW checkout trigger, and full-screen Deep Maroon mobile/tablet navigation overlay.
 */
export function SiteHeader({
  totalCartCount,
  searchQuery,
  onSearchQueryChange,
  onOpenCart,
  onQuickViewProduct,
}: SiteHeaderProps) {
  const { language, t } = useLanguage();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const mobileNavOverlayRef = useRef<HTMLDivElement | null>(null);

  // Focus trap, Escape to close, background scroll lock and focus return for the full-screen menu.
  useModalAccessibility(isMobileNavOpen, mobileNavOverlayRef, () => setIsMobileNavOpen(false));

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const quickSearchMatches: FarsanProduct[] = normalizedQuery
    ? FARSAN_PRODUCTS.filter((productItem) =>
        doesProductMatchSearch(productItem, normalizedQuery)
      ).slice(0, 5)
    : [];

  useEffect(() => {
    /** Close open overlays when the user presses Escape. */
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileNavOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  /** Close the mobile overlay and jump smoothly to a section anchor. */
  function handleMobileNavLinkClick(): void {
    setIsMobileNavOpen(false);
  }

  /** Jump to product quick view from a search result chip and close the search drawer. */
  function handleSelectSearchProduct(productId: string): void {
    setIsSearchOpen(false);
    setIsMobileNavOpen(false);
    onQuickViewProduct(productId);
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
        <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-3 lg:py-gutter-md flex items-center justify-between gap-gutter-sm lg:gap-gutter-lg">
          <a
            href="#hero"
            className="flex items-center gap-gutter-sm group focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm min-w-0"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-primary text-on-primary shrink-0">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="w-[18px] h-[18px] lg:w-[22px] lg:h-[22px]"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="9.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeDasharray="2 2"
                />
                <path
                  d="M12 4.5C13.8 7.5 16.5 9.2 19.5 12C16.5 14.8 13.8 16.5 12 19.5C10.2 16.5 7.5 14.8 4.5 12C7.5 9.2 10.2 7.5 12 4.5Z"
                  stroke="#F4B942"
                  strokeWidth="1.5"
                  fill="none"
                />
                <circle cx="12" cy="12" r="2.2" fill="#E97927" />
              </svg>
            </span>
            <span className="flex flex-col min-w-0">
              <span className="font-headline text-title-md lg:text-title-lg text-on-surface leading-tight tracking-tight truncate">
                {t('brand.name')}
              </span>
              <span className="font-gujarati text-label-md text-primary tracking-normal truncate lg:hidden">
                {BRAND_INFO.locationMobile}
              </span>
              <span className="hidden lg:inline font-gujarati text-label-md text-primary tracking-normal">
                {language === 'gu' ? BRAND_INFO.locationMobile : BRAND_INFO.locationDesktop}
              </span>
            </span>
          </a>

          <nav aria-label={t('nav.primaryAria')} className="hidden lg:flex items-center gap-gutter-xl">
            {NAVIGATION_LINKS.map((linkItem) => (
              <a
                key={linkItem.href}
                href={linkItem.href}
                className={
                  linkItem.isPrimary
                    ? 'font-label text-label-lg text-primary border-b-2 border-primary pb-0.5'
                    : 'font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change'
                }
              >
                {t(linkItem.labelKey)}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-gutter-xs md:gap-gutter-sm shrink-0">
            <LanguageSwitcher />

            <button
              id="search-toggle-btn"
              type="button"
              aria-label={t('header.searchButtonAria')}
              aria-expanded={isSearchOpen}
              onClick={() => setIsSearchOpen((previousOpen) => !previousOpen)}
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-low border border-outline-variant text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[20px]">search</span>
            </button>

            <button
              id="cart-toggle-btn"
              type="button"
              aria-label={t('header.cartAria', { count: totalCartCount })}
              onClick={onOpenCart}
              className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-low border border-outline-variant text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              <span
                id="cart-count-badge"
                role="status"
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 md:-top-1 md:-right-1 inline-flex items-center justify-center min-w-[18px] md:min-w-[20px] h-[18px] md:h-5 px-1 md:px-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md tabular-nums"
              >
                <span>{totalCartCount}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider transition-transform duration-state-change ease-state-change hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span>{t('header.orderNow')}</span>
            </button>

            <button
              id="mobile-menu-open"
              type="button"
              aria-label={t('header.openMenuAria')}
              aria-expanded={isMobileNavOpen}
              onClick={() => setIsMobileNavOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary text-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
          </div>
        </div>

        {isSearchOpen && (
          <div id="search-drawer" className="border-t border-outline-variant bg-surface-container-low">
            <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-md">
                <span className="material-symbols-outlined text-on-surface-variant">search</span>
                <input
                  id="search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(event) => onSearchQueryChange(event.target.value)}
                  placeholder={t('header.searchPlaceholder')}
                  autoFocus
                  className="w-full bg-transparent border-none text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchQueryChange('')}
                    className="font-label text-label-md text-on-surface-variant hover:text-primary uppercase"
                  >
                    {t('header.clear')}
                  </button>
                )}
                <button
                  id="search-close-btn"
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="font-label text-label-md text-primary uppercase"
                >
                  {t('header.close')}
                </button>
              </div>

              {normalizedQuery && (
                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs border-t border-outline-variant/60">
                  {quickSearchMatches.length > 0 ? (
                    quickSearchMatches.map((matchedProduct) => (
                      <button
                        key={matchedProduct.id}
                        type="button"
                        onClick={() => handleSelectSearchProduct(matchedProduct.id)}
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full bg-surface border border-outline-variant text-body-sm text-on-surface hover:bg-surface-container"
                      >
                        <span className="font-semibold">
                          {getLocalizedProductTitle(language, matchedProduct)}
                        </span>
                        <span className="text-on-surface-variant">{t('header.quickViewSuffix')}</span>
                      </button>
                    ))
                  ) : (
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {t('header.noMatch', { query: searchQuery })}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {isMobileNavOpen && (
        <div
          id="mobile-nav-overlay"
          ref={mobileNavOverlayRef}
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.mobileAria')}
          className="fixed inset-0 z-50 bg-primary text-on-primary flex flex-col justify-between p-gutter-lg overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <span className="font-headline text-title-lg text-on-primary">
              {t('brand.name')}
            </span>
            <button
              id="mobile-menu-close"
              type="button"
              aria-label={t('header.closeMenuAria')}
              onClick={() => setIsMobileNavOpen(false)}
              className="w-11 h-11 rounded-full border border-on-primary/30 flex items-center justify-center text-on-primary"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="my-gutter-lg">
            <label htmlFor="mobile-overlay-search" className="sr-only">
              {t('header.searchButtonAria')}
            </label>
            <div className="flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-full bg-on-primary/10 border border-on-primary/25">
              <span className="material-symbols-outlined text-tertiary text-[20px]">search</span>
              <input
                id="mobile-overlay-search"
                type="text"
                value={searchQuery}
                onChange={(event) => onSearchQueryChange(event.target.value)}
                placeholder={t('header.searchPlaceholderShort')}
                className="w-full bg-transparent border-none text-body-md text-on-primary placeholder:text-on-primary/70 focus:outline-none focus:ring-0"
              />
            </div>
            {normalizedQuery && quickSearchMatches.length > 0 && (
              <div className="flex flex-wrap gap-gutter-xs mt-gutter-sm">
                {quickSearchMatches.map((matchedProduct) => (
                  <button
                    key={matchedProduct.id}
                    type="button"
                    onClick={() => handleSelectSearchProduct(matchedProduct.id)}
                    className="px-gutter-md py-1.5 rounded-full bg-tertiary text-on-tertiary font-label text-label-md"
                  >
                    {getLocalizedProductTitle(language, matchedProduct)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <nav className="flex flex-col gap-gutter-lg my-auto" aria-label={t('nav.fullScreenAria')}>
            {NAVIGATION_LINKS.map((linkItem) => (
              <a
                key={linkItem.href}
                href={linkItem.href}
                onClick={handleMobileNavLinkClick}
                className="font-display text-display-md-mobile md:text-display-md text-on-primary hover:text-tertiary transition-colors"
              >
                {t(linkItem.labelKey)}
              </a>
            ))}
          </nav>

          <div className="pt-gutter-md border-t border-on-primary/20 flex items-center justify-between gap-2">
            <a
              href={ORDER_CONTACT.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-md text-tertiary hover:underline"
            >
              {t('header.whatsappOrder', { phone: ORDER_CONTACT.displayPhone })}
            </a>
            <span className="font-body text-body-sm text-on-primary/80">
              {t('hero.pillLocation')}
            </span>
          </div>
        </div>
      )}
    </>
  );
}

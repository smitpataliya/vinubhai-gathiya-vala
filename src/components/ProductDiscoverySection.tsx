import { useState, type ReactNode } from 'react';
import {
  CATEGORY_CHIPS,
  DISCOVERY_GRID_PRODUCT_IDS,
  FARSAN_PRODUCTS,
  findProductById,
} from '@/data/farsanCatalog';
import { useLanguage } from '@/i18n/languageContext';
import {
  doesProductMatchSearch,
  getLocalizedCollectionLabel,
  getLocalizedProductDescription,
  getLocalizedProductTitle,
} from '@/i18n/productText';
import type { TranslationKey } from '@/i18n/translations';
import { formatProductPriceLabel } from '@/utils/pricing';
import type { FarsanCategory, FarsanProduct, PacketWeight } from '@/types/farsan';

interface ProductDiscoverySectionProps {
  searchQuery: string;
  onClearSearch: () => void;
  onQuickViewProduct: (productId: string) => void;
  onAddToCart: (product: FarsanProduct, size: PacketWeight) => void;
}

interface TiltCardContainerProps {
  children: ReactNode;
  className: string;
  dataCategory: string;
}

const DEFAULT_GRID_PRODUCTS: FarsanProduct[] = DISCOVERY_GRID_PRODUCT_IDS.map((productId) =>
  findProductById(productId)
).filter((productItem): productItem is FarsanProduct => productItem !== undefined);

/**
 * Interactive 3D perspective-tilt card wrapper responding smoothly to pointer coordinates.
 */
function TiltCardContainer({ children, className, dataCategory }: TiltCardContainerProps) {
  const [tiltTransform, setTiltTransform] = useState('perspective(900px) rotateX(0deg) rotateY(0deg)');

  /** Calculate subtle 3D tilt angle based on cursor position over the card. */
  function handleCardPointerMove(event: React.PointerEvent<HTMLElement>): void {
    if (event.pointerType === 'touch') return;
    const cardBounds = event.currentTarget.getBoundingClientRect();
    const normalizedX = (event.clientX - cardBounds.left) / cardBounds.width - 0.5;
    const normalizedY = (event.clientY - cardBounds.top) / cardBounds.height - 0.5;
    const rotateY = (normalizedX * 7).toFixed(2);
    const rotateX = (-normalizedY * 7).toFixed(2);
    setTiltTransform(`perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`);
  }

  /** Reset card 3D tilt when pointer leaves. */
  function handleCardPointerLeave(): void {
    setTiltTransform('perspective(900px) rotateX(0deg) rotateY(0deg)');
  }

  return (
    <article
      data-category={dataCategory}
      onPointerMove={handleCardPointerMove}
      onPointerLeave={handleCardPointerLeave}
      style={{ transform: tiltTransform, transformStyle: 'preserve-3d' }}
      className={className}
    >
      {children}
    </article>
  );
}

/**
 * Product Discovery grid with horizontally scrollable mobile chips, wrapped desktop/tablet
 * category filters, live search filtering, 3D tilt cards, real product photography, and 3D Quick View triggers.
 */
export function ProductDiscoverySection({
  searchQuery,
  onClearSearch,
  onQuickViewProduct,
  onAddToCart,
}: ProductDiscoverySectionProps) {
  const { language, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<FarsanCategory>('all');
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // When searching or filtering a category, include all matching varieties across the catalog.
  const sourceProducts =
    normalizedQuery || selectedCategory !== 'all' ? FARSAN_PRODUCTS : DEFAULT_GRID_PRODUCTS;

  const visibleProducts = sourceProducts.filter((productItem) => {
    const matchesCategory =
      selectedCategory === 'all' || productItem.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    return doesProductMatchSearch(productItem, normalizedQuery);
  });
  const priceOnRequestLabel = t('common.priceOnRequest');

  return (
    <section
      id="explore-farsan"
      className="py-section-sm md:py-section-lg bg-surface-container-low border-b border-outline-variant"
    >
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md md:gap-gutter-lg mb-gutter-md md:mb-gutter-xl">
          <div className="max-w-2xl">
            <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase tracking-tight mb-gutter-xs md:mb-gutter-sm">
              {t('discovery.title')}
            </h2>
            <p className="hidden md:block font-body text-body-lg text-on-surface-variant">
              {t('discovery.subtitle')}
            </p>
          </div>
          <p className="hidden md:block font-gujarati text-gujarati-accent text-primary">
            ગાંઠિયા • સેવ • કચોરી • ફાફડા • ચવાણું
          </p>
        </div>

        {/* Category Filter Chips: horizontally scrollable on mobile, wrapped on tablet/desktop */}
        <div
          className="flex items-center md:flex-wrap gap-gutter-sm overflow-x-auto no-scrollbar pb-gutter-md md:pb-0 mb-gutter-sm md:mb-gutter-xl"
          role="group"
          aria-label={t('discovery.categoriesAria')}
        >
          {CATEGORY_CHIPS.map((chipItem) => {
            const isSelected = selectedCategory === chipItem.id;
            return (
              <button
                key={chipItem.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(chipItem.id)}
                className={
                  isSelected
                    ? 'shrink-0 px-gutter-md py-2 rounded-full bg-primary text-on-primary font-label text-label-md transition-colors duration-state-change'
                    : 'shrink-0 px-gutter-md py-2 rounded-full bg-surface border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container transition-colors duration-state-change'
                }
              >
                <span className="md:hidden">
                  {t(`category.${chipItem.id}.short` as TranslationKey)}
                </span>
                <span className="hidden md:inline">
                  {t(`category.${chipItem.id}.full` as TranslationKey)}
                </span>
              </button>
            );
          })}
        </div>

        {normalizedQuery && (
          <div className="mb-gutter-md flex items-center justify-between gap-gutter-sm px-gutter-md py-2 rounded-lg bg-surface border border-outline-variant">
            <span className="font-body text-body-sm text-on-surface-variant">
              {t(visibleProducts.length === 1 ? 'discovery.resultsOne' : 'discovery.resultsMany', {
                count: visibleProducts.length,
              })}{' '}
              <strong className="text-on-surface">&ldquo;{searchQuery}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={onClearSearch}
              className="font-label text-label-md text-primary uppercase hover:underline"
            >
              {t('discovery.resetSearch')}
            </button>
          </div>
        )}

        {visibleProducts.length === 0 ? (
          <div className="bg-surface border border-outline-variant rounded-xl p-gutter-xl text-center">
            <p className="font-headline text-headline-md text-on-surface mb-gutter-xs">
              {t('discovery.noMatchTitle')}
            </p>
            <p className="font-body text-body-md text-on-surface-variant mb-gutter-md">
              {t('discovery.noMatchBody')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                onClearSearch();
              }}
              className="px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md uppercase"
            >
              {t('discovery.showAll')}
            </button>
          </div>
        ) : (
          <div
            id="product-grid"
            className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-gutter-sm md:gap-gutter-lg items-stretch"
          >
            {visibleProducts.map((productItem) => {
              const isFeaturedDesktop = Boolean(
                productItem.featuredInGrid && selectedCategory === 'all' && !normalizedQuery
              );

              if (isFeaturedDesktop) {
                return (
                  <TiltCardContainer
                    key={productItem.id}
                    dataCategory={productItem.category}
                    className="product-card lg:col-span-2 group bg-surface border border-outline-variant rounded-[10px] md:rounded-xl p-gutter-sm md:p-gutter-xl flex flex-col lg:grid lg:grid-cols-2 justify-between gap-gutter-sm md:gap-gutter-lg lg:items-center transition-transform duration-card-hover ease-card-hover shadow-[0_12px_32px_rgba(53,35,28,0.06)]"
                  >
                    <button
                      type="button"
                      onClick={() => onQuickViewProduct(productItem.id)}
                      className={`relative flex items-center justify-center ${productItem.cardContainerTone} rounded-sm md:rounded-lg p-2 md:p-4 overflow-hidden w-full`}
                      aria-label={t('discovery.inspectAria', {
                        title: getLocalizedProductTitle(language, productItem),
                      })}
                    >
                      <img
                        src={productItem.imageUrl}
                        alt={getLocalizedProductTitle(language, productItem)}
                        className="w-full h-36 md:h-64 object-cover rounded-md packet-3d-shadow transition-transform duration-card-hover group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-surface-container-low/95 border border-outline-variant font-label text-[10px] uppercase tracking-wider text-primary shadow-sm">
                        {t('common.view3d')}
                      </span>
                    </button>

                    <div className="flex flex-col justify-between h-full gap-gutter-sm md:gap-gutter-md">
                      <div>
                        <span className="hidden md:inline-block px-gutter-sm py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md mb-gutter-sm">
                          {getLocalizedCollectionLabel(language, productItem)}
                        </span>
                        <h3 className="font-headline text-title-md md:text-display-md text-on-surface leading-snug md:mb-gutter-xs">
                          {getLocalizedProductTitle(language, productItem)}
                        </h3>
                        <p className="md:hidden font-body text-body-sm text-on-surface-variant">
                          250g • 500g • 1kg
                        </p>
                        <p className="hidden md:block font-body text-body-md text-on-surface-variant text-pretty mb-gutter-md">
                          {getLocalizedProductDescription(language, productItem)}
                        </p>
                        <p className="hidden md:block font-body text-body-sm text-on-surface-variant">
                          {t('discovery.sizes', { sizes: productItem.availableWeights.join(' • ') })}
                        </p>
                      </div>

                      <div className="flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-gutter-sm md:pt-gutter-md md:border-t md:border-outline-variant">
                        <span className="font-title text-body-sm md:text-title-lg text-primary md:text-on-surface font-bold tabular-nums">
                          {formatProductPriceLabel(productItem, '250g', priceOnRequestLabel)}
                        </span>
                        <div className="flex items-center gap-gutter-sm">
                          <button
                            type="button"
                            onClick={() => onQuickViewProduct(productItem.id)}
                            className="hidden md:inline-flex px-gutter-md py-2.5 rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-md hover:bg-surface-container"
                          >
                            {t('discovery.quickView3d')}
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddToCart(productItem, '250g')}
                            className="w-full md:w-auto inline-flex items-center justify-center gap-gutter-xs py-2.5 md:px-gutter-md md:py-2.5 rounded-[10px] md:rounded-full bg-primary text-on-primary font-label text-label-md uppercase md:normal-case hover:scale-[1.02] transition-transform"
                          >
                            {t('common.addToCart')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </TiltCardContainer>
                );
              }

              return (
                <TiltCardContainer
                  key={productItem.id}
                  dataCategory={productItem.category}
                  className="product-card group bg-surface border border-outline-variant rounded-[10px] md:rounded-xl p-gutter-sm md:p-gutter-lg flex flex-col justify-between gap-gutter-sm md:gap-gutter-md transition-transform duration-card-hover ease-card-hover shadow-[0_12px_32px_rgba(53,35,28,0.06)]"
                >
                  <button
                    type="button"
                    onClick={() => onQuickViewProduct(productItem.id)}
                    className={`relative flex items-center justify-center ${productItem.cardContainerTone} rounded-sm md:rounded-lg p-1.5 md:p-3 overflow-hidden w-full`}
                    aria-label={t('discovery.inspectAria', {
                        title: getLocalizedProductTitle(language, productItem),
                      })}
                  >
                    <img
                      src={productItem.imageUrl}
                      alt={getLocalizedProductTitle(language, productItem)}
                      className="w-full h-36 md:h-52 object-cover rounded-md packet-3d-shadow transition-transform duration-card-hover group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-surface-container-low/95 border border-outline-variant font-label text-[10px] uppercase tracking-wider text-primary shadow-sm">
                      {t('common.badge3d')}
                    </span>
                  </button>

                  <div className="flex flex-col gap-1 md:gap-gutter-xs">
                    <span
                      className={`hidden md:inline font-label text-label-md uppercase ${
                        productItem.id === 'tikha-gathiya'
                          ? 'text-on-secondary-container'
                          : 'text-primary'
                      }`}
                    >
                      {getLocalizedCollectionLabel(language, productItem)}
                    </span>
                    <h3 className="font-headline text-title-md md:text-headline-md text-on-surface leading-snug">
                      {getLocalizedProductTitle(language, productItem)}
                    </h3>
                    <p className="hidden md:block font-body text-body-sm text-on-surface-variant">
                      {getLocalizedProductDescription(language, productItem)}
                    </p>
                    <p className="md:hidden font-body text-body-sm text-on-surface-variant">
                      {productItem.availableWeights.join(' • ')}
                    </p>
                    <p className="hidden md:block font-body text-body-sm text-on-surface-variant">
                      {t('discovery.sizes', { sizes: productItem.availableWeights.join(' • ') })}
                    </p>
                  </div>

                  <div className="flex flex-col gap-gutter-sm md:pt-gutter-sm md:border-t md:border-outline-variant">
                    <span className="font-title text-body-sm md:text-title-md text-primary md:text-on-surface font-bold tabular-nums">
                      {formatProductPriceLabel(productItem, '250g', priceOnRequestLabel)}
                    </span>
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => onQuickViewProduct(productItem.id)}
                        className="hidden md:inline-flex px-gutter-md py-2 rounded-full border border-outline-variant bg-surface-container-low font-label text-label-md text-on-surface hover:bg-surface-container"
                      >
                        {t('common.view3d')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart(productItem, '250g')}
                        className="w-full md:w-auto py-2.5 md:px-gutter-md md:py-2 rounded-[10px] md:rounded-full bg-primary text-on-primary font-label text-label-md uppercase md:normal-case"
                      >
                        {t('common.addToCart')}
                      </button>
                    </div>
                  </div>
                </TiltCardContainer>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { SignaturePouchCanvas } from '@/components/SignaturePouchCanvas';
import { BRAND_INFO } from '@/data/farsanCatalog';
import { buildSingleProductWhatsAppUrl } from '@/utils/whatsappOrder';
import type { FarsanProduct, PacketWeight } from '@/types/farsan';

interface QuickViewModalProps {
  product: FarsanProduct | null;
  onClose: () => void;
  onAddToCart: (product: FarsanProduct, size: PacketWeight) => void;
}

type InspectorViewMode = '3d' | 'photo';

/**
 * Accessible modal displaying an interactive 360-degree 3D pouch inspector alongside
 * a full-resolution real product photograph tab, weight selector, Add to Cart, and direct WhatsApp order.
 */
export function QuickViewModal({ product, onClose, onAddToCart }: QuickViewModalProps) {
  const [selectedWeight, setSelectedWeight] = useState<PacketWeight>('250g');
  const [viewMode, setViewMode] = useState<InspectorViewMode>('3d');
  const [resetSignal, setResetSignal] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedWeight(product.availableWeights[0] ?? '250g');
      setViewMode('3d');
      setResetSignal((previousValue) => previousValue + 1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    /** Close Quick View modal when Escape is pressed. */
    function handleEscape(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [product, onClose]);

  if (!product) return null;

  /** Add the inspected product at the chosen weight and close the modal. */
  function handleConfirmAdd(): void {
    if (!product) return;
    onAddToCart(product, selectedWeight);
    onClose();
  }

  return (
    <div
      id="quick-view-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qv-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-dark-brown/60 flex items-center justify-center p-gutter-md"
    >
      <div className="bg-surface-container-low border border-outline-variant rounded-xl max-w-3xl w-full p-gutter-lg md:p-gutter-xl grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg items-center relative shadow-[0_24px_60px_rgba(53,35,28,0.28)] max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-surface border border-outline-variant flex items-center justify-center hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>

        <div className={`${product.cardContainerTone} rounded-lg p-3 flex flex-col gap-2`}>
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-surface border border-outline-variant p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={
                  viewMode === '3d'
                    ? 'px-3 py-1 rounded-full bg-primary text-on-primary font-label text-[11px] uppercase'
                    : 'px-3 py-1 rounded-full text-on-surface font-label text-[11px] uppercase'
                }
              >
                3D Model
              </button>
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={
                  viewMode === 'photo'
                    ? 'px-3 py-1 rounded-full bg-primary text-on-primary font-label text-[11px] uppercase'
                    : 'px-3 py-1 rounded-full text-on-surface font-label text-[11px] uppercase'
                }
              >
                Real Photo
              </button>
            </div>

            {viewMode === '3d' && (
              <button
                type="button"
                onClick={() => setResetSignal((previousValue) => previousValue + 1)}
                className="px-2.5 py-1 rounded-full bg-surface border border-outline-variant font-label text-[11px] uppercase text-primary hover:bg-primary hover:text-on-primary transition-colors"
              >
                Reset
              </button>
            )}
          </div>

          <div className="relative h-64 sm:h-72 w-full rounded-md overflow-hidden flex items-center justify-center">
            {viewMode === '3d' ? (
              <>
                <SignaturePouchCanvas
                  product={product}
                  canvasId="quick-view-3d-canvas"
                  resetSignal={resetSignal}
                />
                <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-dark-brown/75 text-soft-ivory font-label text-[10px] uppercase tracking-wider pointer-events-none whitespace-nowrap">
                  Drag 360° to Inspect Front &amp; Back
                </span>
              </>
            ) : (
              <img
                id="qv-img"
                src={product.imageUrl}
                alt={product.title}
                className="w-full h-full object-cover rounded-md"
              />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <span id="qv-cat" className="font-label text-label-md uppercase text-primary">
            {product.collectionLabel}
          </span>
          <h3 id="qv-title" className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface">
            {product.title}
          </h3>
          <span className="font-gujarati text-body-sm text-primary">
            {product.gujaratiTitle}
          </span>
          <p id="qv-desc" className="font-body text-body-md text-on-surface-variant">
            {product.description}
          </p>
          <p className="font-title text-title-md text-on-surface">{BRAND_INFO.pricePlaceholder}</p>

          <div className="flex flex-col gap-gutter-xs pt-1">
            <span className="font-label text-label-md uppercase text-on-surface-variant">
              Select Weight
            </span>
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {product.availableWeights.map((weightOption) => {
                const isSelected = selectedWeight === weightOption;
                return (
                  <button
                    key={weightOption}
                    type="button"
                    onClick={() => setSelectedWeight(weightOption)}
                    className={
                      isSelected
                        ? 'px-gutter-md py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md'
                        : 'px-gutter-md py-1.5 rounded-full bg-surface border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container'
                    }
                  >
                    {weightOption}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-gutter-sm">
            <button
              id="qv-add-btn"
              type="button"
              onClick={handleConfirmAdd}
              className="w-full px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase hover:scale-[1.01] transition-transform"
            >
              Add to Cart
            </button>

            <a
              href={buildSingleProductWhatsAppUrl(product, selectedWeight)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-gutter-lg py-2.5 rounded-full border border-primary text-primary bg-surface font-label text-label-md uppercase text-center hover:bg-primary hover:text-on-primary transition-colors"
            >
              Order Now on WhatsApp ({BRAND_INFO.orderPhoneDisplay})
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

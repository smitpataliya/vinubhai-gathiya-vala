import { useEffect, useRef, useState } from 'react';
import { findProductById } from '@/data/farsanCatalog';
import { useModalAccessibility } from '@/hooks/useModalAccessibility';
import { useLanguage } from '@/i18n/languageContext';
import { getLocalizedProductTitle } from '@/i18n/productText';
import {
  calculateCartSubtotalInr,
  calculateLineTotalInr,
  formatInr,
} from '@/utils/pricing';
import {
  ORDER_CONTACT,
  ORDER_FIELD_LIMITS,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  generateOrderReference,
  type FulfillmentMode,
} from '@/utils/whatsappOrder';
import type { CartItem, PacketWeight } from '@/types/farsan';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: PacketWeight, delta: number) => void;
  onRemoveItem: (productId: string, size: PacketWeight) => void;
  onClearCart: () => void;
}

/**
 * Responsive Shopping Bag & Direct WhatsApp Order Checkout drawer:
 * - Renders as a bottom sheet on mobile (<md) and right slide-over drawer on tablet & desktop (md+).
 * - Collects customer details and sends the formatted order directly to 8780749756 via WhatsApp.
 */
export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const { language, t } = useLanguage();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [validationError, setValidationError] = useState('');
  const [dispatchedOrderUrl, setDispatchedOrderUrl] = useState<string | null>(null);
  const [dispatchedMessage, setDispatchedMessage] = useState<string>('');
  const [dispatchedOrderReference, setDispatchedOrderReference] = useState<string>('');
  const [copiedOrderText, setCopiedOrderText] = useState(false);
  const cartDrawerRef = useRef<HTMLElement | null>(null);

  const totalPacketCount = items.reduce((runningSum, currentItem) => runningSum + currentItem.quantity, 0);
  const cartSubtotalInr = calculateCartSubtotalInr(items);

  useEffect(() => {
    if (!isOpen) {
      setValidationError('');
      setDispatchedOrderUrl(null);
      setCopiedOrderText(false);
    }
  }, [isOpen]);

  // Focus trap, Escape to close, background scroll lock and focus return to the opening control.
  useModalAccessibility(isOpen, cartDrawerRef, onClose);

  if (!isOpen) return null;

  /** Validate checkout inputs and open WhatsApp to send the order directly to 8780749756. */
  function handlePlaceWhatsAppOrder(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (items.length === 0) return;

    if (!customerName.trim()) {
      setValidationError(t('cart.errorName'));
      return;
    }

    if (fulfillmentMode === 'delivery' && !deliveryAddress.trim()) {
      setValidationError(t('cart.errorAddress'));
      return;
    }

    setValidationError('');
    const newOrderReference = generateOrderReference();
    const formattedOrderMessage = buildWhatsAppOrderMessage(
      items,
      {
        customerName,
        customerPhone,
        fulfillmentMode,
        deliveryAddress,
        orderNotes,
      },
      newOrderReference
    );
    const whatsappOrderUrl = buildWhatsAppOrderUrl(formattedOrderMessage);

    setDispatchedOrderReference(newOrderReference);
    setDispatchedMessage(formattedOrderMessage);
    setDispatchedOrderUrl(whatsappOrderUrl);
    setCopiedOrderText(false);

    window.open(whatsappOrderUrl, '_blank', 'noopener,noreferrer');
  }

  /** Copy the formatted order text to clipboard as a backup if WhatsApp desktop is unavailable. */
  async function handleCopyOrderDetails(): Promise<void> {
    if (!dispatchedMessage) return;
    try {
      await navigator.clipboard.writeText(dispatchedMessage);
      setCopiedOrderText(true);
    } catch {
      setCopiedOrderText(false);
    }
  }

  return (
    <aside
      id="cart-drawer"
      ref={cartDrawerRef}
      role="dialog"
      aria-modal="true"
      aria-label={t('cart.dialogAria')}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-dark-brown/60 md:bg-dark-brown/50 flex items-end justify-center md:items-stretch md:justify-end"
    >
      <div className="bg-surface-container-low w-full max-w-[440px] md:max-w-md max-h-[90vh] md:max-h-full md:h-full rounded-t-xl md:rounded-none p-gutter-lg md:p-gutter-xl border-t md:border-t-0 md:border-l border-outline-variant flex flex-col justify-between gap-gutter-md shadow-[0_-12px_36px_rgba(53,35,28,0.22)] md:shadow-none">
        <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant shrink-0">
          <div>
            <h3 className="font-headline text-headline-md text-on-surface">{t('cart.title')}</h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              {t('cart.subtitle', { phone: ORDER_CONTACT.displayPhone })}
            </p>
          </div>
          <button
            type="button"
            id="cart-close-btn"
            onClick={onClose}
            aria-label={t('cart.closeAria')}
            className="w-10 h-10 md:w-9 md:h-9 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-gutter-md">
          <div id="cart-items-list" className="flex flex-col gap-gutter-sm">
            {items.length === 0 ? (
              <div className="py-gutter-xl text-center">
                <p className="font-headline text-title-lg text-on-surface mb-1">
                  {t('cart.emptyTitle')}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {t('cart.emptyBody')}
                </p>
              </div>
            ) : (
              items.map((cartItem) => {
                const cartItemProduct = findProductById(cartItem.productId);
                const cartItemTitle = cartItemProduct
                  ? getLocalizedProductTitle(language, cartItemProduct)
                  : cartItem.title;
                return (
                <div
                  key={`${cartItem.productId}-${cartItem.size}`}
                  className="flex items-center justify-between gap-3 p-2.5 md:p-3 rounded-lg bg-surface border border-outline-variant"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={cartItem.imageUrl}
                      alt={cartItemTitle}
                      className="w-14 h-14 object-cover rounded-md border border-outline-variant/60 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-title text-body-md md:text-title-md text-on-surface font-bold truncate">
                        {cartItemTitle}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {t('cart.size', { size: cartItem.size })} •{' '}
                        {calculateLineTotalInr(cartItem) === undefined
                          ? t('common.priceOnRequest')
                          : t('cart.each', { price: formatInr(cartItem.unitPriceInr ?? 0) })}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(cartItem.productId, cartItem.size)}
                        aria-label={t('cart.removeAria', { title: cartItemTitle })}
                        className="text-primary hover:underline text-label-md mt-0.5"
                      >
                        {t('cart.remove')}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(cartItem.productId, cartItem.size, -1)}
                      aria-label={t('cart.decreaseAria', { title: cartItemTitle })}
                      className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center font-bold hover:bg-surface-container"
                    >
                      -
                    </button>
                    <span className="font-title text-body-md tabular-nums min-w-[1.25rem] text-center">
                      {cartItem.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(cartItem.productId, cartItem.size, 1)}
                      aria-label={t('cart.increaseAria', { title: cartItemTitle })}
                      className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center font-bold hover:bg-surface-container"
                    >
                      +
                    </button>
                  </div>
                </div>
                );
              })
            )}
          </div>

          {items.length > 0 && (
            <form
              id="whatsapp-order-form"
              onSubmit={handlePlaceWhatsAppOrder}
              className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md uppercase tracking-wider text-primary">
                  {t('cart.orderDetails')}
                </span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="font-label text-[11px] uppercase text-on-surface-variant hover:text-primary"
                >
                  {t('cart.clearBag')}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFulfillmentMode('delivery')}
                  className={
                    fulfillmentMode === 'delivery'
                      ? 'py-2 rounded-lg bg-primary text-on-primary font-label text-label-md uppercase'
                      : 'py-2 rounded-lg bg-surface border border-outline-variant text-on-surface font-label text-label-md uppercase'
                  }
                >
                  {t('cart.delivery')}
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillmentMode('pickup')}
                  className={
                    fulfillmentMode === 'pickup'
                      ? 'py-2 rounded-lg bg-primary text-on-primary font-label text-label-md uppercase'
                      : 'py-2 rounded-lg bg-surface border border-outline-variant text-on-surface font-label text-label-md uppercase'
                  }
                >
                  {t('cart.pickup')}
                </button>
              </div>

              <div>
                <label htmlFor="order-customer-name" className="sr-only">
                  {t('cart.nameLabel')}
                </label>
                <input
                  id="order-customer-name"
                  type="text"
                  required
                  maxLength={ORDER_FIELD_LIMITS.customerName}
                  autoComplete="name"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder={t('cart.namePlaceholder')}
                  className="w-full rounded-lg bg-surface border border-outline-variant px-3 py-2.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="order-customer-phone" className="sr-only">
                  {t('cart.phoneLabel')}
                </label>
                <input
                  id="order-customer-phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={ORDER_FIELD_LIMITS.customerPhone}
                  autoComplete="tel"
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder={t('cart.phonePlaceholder')}
                  className="w-full rounded-lg bg-surface border border-outline-variant px-3 py-2.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary"
                />
              </div>

              {fulfillmentMode === 'delivery' && (
                <div>
                  <label htmlFor="order-delivery-address" className="sr-only">
                    {t('cart.addressLabel')}
                  </label>
                  <textarea
                    id="order-delivery-address"
                    rows={2}
                    required
                    maxLength={ORDER_FIELD_LIMITS.deliveryAddress}
                    autoComplete="street-address"
                    value={deliveryAddress}
                    onChange={(event) => setDeliveryAddress(event.target.value)}
                    placeholder={t('cart.addressPlaceholder')}
                    className="w-full rounded-lg bg-surface border border-outline-variant px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary resize-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="order-notes" className="sr-only">
                  {t('cart.notesLabel')}
                </label>
                <input
                  id="order-notes"
                  type="text"
                  maxLength={ORDER_FIELD_LIMITS.orderNotes}
                  value={orderNotes}
                  onChange={(event) => setOrderNotes(event.target.value)}
                  placeholder={t('cart.notesPlaceholder')}
                  className="w-full rounded-lg bg-surface border border-outline-variant px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary"
                />
              </div>

              {validationError && (
                <p
                  role="alert"
                  className="rounded-lg bg-primary-container border border-error/40 px-3 py-2 font-body text-body-sm text-error"
                >
                  {validationError}
                </p>
              )}

              {dispatchedOrderUrl && (
                <div
                  role="status"
                  className="rounded-lg bg-tertiary-container border border-outline-variant p-3 flex flex-col gap-2"
                >
                  <p className="font-title text-body-sm text-on-tertiary-container">
                    {t('cart.orderReady', {
                      reference: dispatchedOrderReference,
                      phone: ORDER_CONTACT.displayPhone,
                    })}
                  </p>
                  <p className="font-body text-body-sm text-on-tertiary-container">
                    <strong>{t('cart.notPlaced')}</strong> {t('cart.notPlacedHelp')}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={dispatchedOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-full bg-success text-on-success font-label text-[11px] uppercase"
                    >
                      {t('cart.openWhatsApp')}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyOrderDetails}
                      className="px-3 py-1.5 rounded-full bg-surface border border-outline-variant text-on-surface font-label text-[11px] uppercase"
                    >
                      {copiedOrderText ? t('cart.copied') : t('cart.copyOrder')}
                    </button>
                    <a
                      href={ORDER_CONTACT.telHref}
                      className="px-3 py-1.5 rounded-full bg-surface border border-outline-variant text-primary font-label text-[11px] uppercase"
                    >
                      {t('cart.call', { number: ORDER_CONTACT.rawNumber })}
                    </a>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col gap-2">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-title text-on-surface">
                    {t(totalPacketCount === 1 ? 'cart.totalItemsOne' : 'cart.totalItemsMany', {
                      count: totalPacketCount,
                    })}
                  </span>
                  <span className="font-title text-primary">
                    {cartSubtotalInr === null ? t('common.priceOnRequest') : formatInr(cartSubtotalInr)}
                  </span>
                </div>
                <p className="font-body text-[11px] text-on-surface-variant">{t('cart.privacy')}</p>

                <button
                  type="submit"
                  id="whatsapp-checkout-btn"
                  className="w-full py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:scale-[1.01] transition-transform flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    send
                  </span>
                  <span>{t('cart.submit', { number: ORDER_CONTACT.rawNumber })}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </aside>
  );
}

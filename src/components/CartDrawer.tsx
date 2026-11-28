import { useEffect, useState } from 'react';
import { BRAND_INFO } from '@/data/farsanCatalog';
import {
  ORDER_CONTACT,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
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
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [validationError, setValidationError] = useState('');
  const [dispatchedOrderUrl, setDispatchedOrderUrl] = useState<string | null>(null);
  const [dispatchedMessage, setDispatchedMessage] = useState<string>('');
  const [copiedOrderText, setCopiedOrderText] = useState(false);

  const totalPacketCount = items.reduce((runningSum, currentItem) => runningSum + currentItem.quantity, 0);

  useEffect(() => {
    if (!isOpen) {
      setValidationError('');
      setDispatchedOrderUrl(null);
      setCopiedOrderText(false);
      return;
    }

    /** Close the shopping bag when the user presses Escape. */
    function handleEscape(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  /** Validate checkout inputs and open WhatsApp to send the order directly to 8780749756. */
  function handlePlaceWhatsAppOrder(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (items.length === 0) return;

    if (!customerName.trim()) {
      setValidationError('Please enter your name to place the order.');
      return;
    }

    if (fulfillmentMode === 'delivery' && !deliveryAddress.trim()) {
      setValidationError('Please enter your delivery address or select Store Pickup.');
      return;
    }

    setValidationError('');
    const formattedOrderMessage = buildWhatsAppOrderMessage(items, {
      customerName,
      customerPhone,
      fulfillmentMode,
      deliveryAddress,
      orderNotes,
    });
    const whatsappOrderUrl = buildWhatsAppOrderUrl(formattedOrderMessage);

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
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag & Order Checkout"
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
            <h3 className="font-headline text-headline-md text-on-surface">Your Order Bag</h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Direct WhatsApp order to {ORDER_CONTACT.displayPhone}
            </p>
          </div>
          <button
            type="button"
            id="cart-close-btn"
            onClick={onClose}
            aria-label="Close shopping bag"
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
                  Your shopping bag is empty
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Explore our Jamnagar farsan varieties to add crispy packs.
                </p>
              </div>
            ) : (
              items.map((cartItem) => (
                <div
                  key={`${cartItem.productId}-${cartItem.size}`}
                  className="flex items-center justify-between gap-3 p-2.5 md:p-3 rounded-lg bg-surface border border-outline-variant"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={cartItem.imageUrl}
                      alt={cartItem.title}
                      className="w-14 h-14 object-cover rounded-md border border-outline-variant/60 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-title text-body-md md:text-title-md text-on-surface font-bold truncate">
                        {cartItem.title}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        Size: {cartItem.size} • {BRAND_INFO.pricePlaceholder}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(cartItem.productId, cartItem.size)}
                        aria-label={`Remove ${cartItem.title}`}
                        className="text-primary hover:underline text-label-md mt-0.5"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(cartItem.productId, cartItem.size, -1)}
                      aria-label={`Decrease ${cartItem.title} quantity`}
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
                      aria-label={`Increase ${cartItem.title} quantity`}
                      className="w-8 h-8 rounded-full border border-outline-variant flex items-center justify-center font-bold hover:bg-surface-container"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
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
                  Order Details
                </span>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="font-label text-[11px] uppercase text-on-surface-variant hover:text-primary"
                >
                  Clear Bag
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
                  Home Delivery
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
                  Store Pickup
                </button>
              </div>

              <div>
                <label htmlFor="order-customer-name" className="sr-only">
                  Your Full Name
                </label>
                <input
                  id="order-customer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-lg bg-surface border border-outline-variant px-3 py-2.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label htmlFor="order-customer-phone" className="sr-only">
                  Your Mobile Number
                </label>
                <input
                  id="order-customer-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder="Your Mobile Number (Optional)"
                  className="w-full rounded-lg bg-surface border border-outline-variant px-3 py-2.5 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary"
                />
              </div>

              {fulfillmentMode === 'delivery' && (
                <div>
                  <label htmlFor="order-delivery-address" className="sr-only">
                    Delivery Address
                  </label>
                  <textarea
                    id="order-delivery-address"
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(event) => setDeliveryAddress(event.target.value)}
                    placeholder="Full Delivery Address & Landmark *"
                    className="w-full rounded-lg bg-surface border border-outline-variant px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary resize-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="order-notes" className="sr-only">
                  Special Instructions
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={orderNotes}
                  onChange={(event) => setOrderNotes(event.target.value)}
                  placeholder="Special note (e.g. extra green chilli, gift pack)"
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
                    Order ready for WhatsApp ({ORDER_CONTACT.displayPhone})!
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={dispatchedOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-full bg-success text-on-success font-label text-[11px] uppercase"
                    >
                      Open WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyOrderDetails}
                      className="px-3 py-1.5 rounded-full bg-surface border border-outline-variant text-on-surface font-label text-[11px] uppercase"
                    >
                      {copiedOrderText ? 'Copied!' : 'Copy Order'}
                    </button>
                    <a
                      href={ORDER_CONTACT.telHref}
                      className="px-3 py-1.5 rounded-full bg-surface border border-outline-variant text-primary font-label text-[11px] uppercase"
                    >
                      Call {ORDER_CONTACT.rawNumber}
                    </a>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col gap-2">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-title text-on-surface">
                    Total Items: {totalPacketCount} pack{totalPacketCount === 1 ? '' : 's'}
                  </span>
                  <span className="font-title text-primary">{BRAND_INFO.pricePlaceholder}</span>
                </div>

                <button
                  type="submit"
                  id="whatsapp-checkout-btn"
                  className="w-full py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider hover:scale-[1.01] transition-transform flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    send
                  </span>
                  <span>Place Order on WhatsApp ({ORDER_CONTACT.rawNumber})</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </aside>
  );
}

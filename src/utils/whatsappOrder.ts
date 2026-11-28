import { calculateCartSubtotalInr, calculateLineTotalInr, formatInr } from '@/utils/pricing';
import type { CartItem, FarsanProduct, PacketWeight } from '@/types/farsan';

export const ORDER_FIELD_LIMITS = {
  customerName: 60,
  customerPhone: 15,
  deliveryAddress: 300,
  orderNotes: 200,
} as const;

const ORDER_REFERENCE_PREFIX = 'VGV';
const ORDER_REFERENCE_RANDOM_LENGTH = 4;

export const ORDER_CONTACT = {
  rawNumber: '8780749756',
  whatsappDigits: '918780749756',
  displayPhone: '+91 87807 49756',
  telHref: 'tel:+918780749756',
  whatsappBaseUrl: 'https://wa.me/918780749756',
} as const;

export type FulfillmentMode = 'delivery' | 'pickup';

export interface OrderCustomerDetails {
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  deliveryAddress: string;
  orderNotes: string;
}

/**
 * Create a short human-readable order reference such as "VGV-281126-K7Q2" so the shop and the
 * customer can refer to the same order on WhatsApp. It is a convenience label only: without a
 * backend its uniqueness is not guaranteed, so it must never be used for payment or fulfilment logic.
 */
export function generateOrderReference(orderDate: Date = new Date()): string {
  const dayOfMonth = String(orderDate.getDate()).padStart(2, '0');
  const monthNumber = String(orderDate.getMonth() + 1).padStart(2, '0');
  const twoDigitYear = String(orderDate.getFullYear()).slice(-2);
  const randomSuffix = Math.random()
    .toString(36)
    .slice(2, 2 + ORDER_REFERENCE_RANDOM_LENGTH)
    .toUpperCase()
    .padEnd(ORDER_REFERENCE_RANDOM_LENGTH, '0');
  return `${ORDER_REFERENCE_PREFIX}-${dayOfMonth}${monthNumber}${twoDigitYear}-${randomSuffix}`;
}

/**
 * Format the customer's shopping bag and delivery/pickup details into a clean,
 * ready-to-send WhatsApp order message for Vinubhai Gathiya Vala.
 * Each line shows its confirmed price when one exists; a subtotal is added only when every line is
 * priced. Free-text fields are trimmed and capped to ORDER_FIELD_LIMITS so the message stays short.
 */
export function buildWhatsAppOrderMessage(
  cartItems: CartItem[],
  customerDetails: OrderCustomerDetails,
  orderReference: string
): string {
  const totalPacketsCount = cartItems.reduce(
    (runningTotal, currentItem) => runningTotal + currentItem.quantity,
    0
  );

  const itemLines = cartItems.map((cartItem, itemIndex) => {
    const lineTotalInr = calculateLineTotalInr(cartItem);
    const lineAmountText = lineTotalInr === undefined ? '' : ` = ${formatInr(lineTotalInr)}`;
    return `${itemIndex + 1}. ${cartItem.title} (${cartItem.size}) x ${cartItem.quantity}${lineAmountText}`;
  });
  const subtotalInr = calculateCartSubtotalInr(cartItems);

  const messageLines: string[] = [
    '*New Order — Vinubhai Gathiya Vala (Jamnagar)*',
    `*Order Ref:* ${orderReference}`,
    '',
    '*Order Items:*',
    ...itemLines,
    `Total Packets: ${totalPacketsCount}`,
  ];

  if (subtotalInr !== null) {
    messageLines.push(`*Items Total:* ${formatInr(subtotalInr)} (delivery charges extra, if any)`);
  }

  messageLines.push(
    '',
    `*Customer Name:* ${customerDetails.customerName.trim().slice(0, ORDER_FIELD_LIMITS.customerName)}`
  );

  if (customerDetails.customerPhone.trim()) {
    messageLines.push(
      `*Contact Number:* ${customerDetails.customerPhone.trim().slice(0, ORDER_FIELD_LIMITS.customerPhone)}`
    );
  }

  messageLines.push(
    `*Order Type:* ${
      customerDetails.fulfillmentMode === 'delivery' ? 'Home Delivery' : 'Store Pickup (Jamnagar)'
    }`
  );

  if (customerDetails.fulfillmentMode === 'delivery' && customerDetails.deliveryAddress.trim()) {
    messageLines.push(
      `*Delivery Address:* ${customerDetails.deliveryAddress.trim().slice(0, ORDER_FIELD_LIMITS.deliveryAddress)}`
    );
  }

  if (customerDetails.orderNotes.trim()) {
    messageLines.push(
      `*Notes:* ${customerDetails.orderNotes.trim().slice(0, ORDER_FIELD_LIMITS.orderNotes)}`
    );
  }

  messageLines.push('', 'Please confirm availability, total price, and dispatch time.');
  return messageLines.join('\n');
}

/**
 * Build a direct WhatsApp URL targeting 8780749756 with the pre-filled message text.
 */
export function buildWhatsAppOrderUrl(messageText: string): string {
  return `${ORDER_CONTACT.whatsappBaseUrl}?text=${encodeURIComponent(messageText)}`;
}

/**
 * Build a quick single-product WhatsApp order URL for instant ordering from Quick View or Showcase.
 */
export function buildSingleProductWhatsAppUrl(
  farsanProduct: FarsanProduct,
  selectedWeight: PacketWeight
): string {
  const quickMessage = [
    '*Quick Order — Vinubhai Gathiya Vala (Jamnagar)*',
    '',
    `*Product:* ${farsanProduct.title} (${farsanProduct.gujaratiTitle})`,
    `*Packet Weight:* ${selectedWeight}`,
    '*Quantity:* 1',
    '',
    'Please share price and delivery/pickup details.',
  ].join('\n');

  return buildWhatsAppOrderUrl(quickMessage);
}

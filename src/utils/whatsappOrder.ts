import type { CartItem, FarsanProduct, PacketWeight } from '@/types/farsan';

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
 * Format the customer's shopping bag and delivery/pickup details into a clean,
 * ready-to-send WhatsApp order message for Vinubhai Gathiya Vala.
 */
export function buildWhatsAppOrderMessage(
  cartItems: CartItem[],
  customerDetails: OrderCustomerDetails
): string {
  const totalPacketsCount = cartItems.reduce(
    (runningTotal, currentItem) => runningTotal + currentItem.quantity,
    0
  );

  const itemLines = cartItems.map(
    (cartItem, itemIndex) =>
      `${itemIndex + 1}. ${cartItem.title} (${cartItem.size}) x ${cartItem.quantity}`
  );

  const messageLines: string[] = [
    '*New Order — Vinubhai Gathiya Vala (Jamnagar)*',
    '',
    '*Order Items:*',
    ...itemLines,
    `Total Packets: ${totalPacketsCount}`,
    '',
    `*Customer Name:* ${customerDetails.customerName.trim()}`,
  ];

  if (customerDetails.customerPhone.trim()) {
    messageLines.push(`*Contact Number:* ${customerDetails.customerPhone.trim()}`);
  }

  messageLines.push(
    `*Order Type:* ${
      customerDetails.fulfillmentMode === 'delivery' ? 'Home Delivery' : 'Store Pickup (Jamnagar)'
    }`
  );

  if (customerDetails.fulfillmentMode === 'delivery' && customerDetails.deliveryAddress.trim()) {
    messageLines.push(`*Delivery Address:* ${customerDetails.deliveryAddress.trim()}`);
  }

  if (customerDetails.orderNotes.trim()) {
    messageLines.push(`*Notes:* ${customerDetails.orderNotes.trim()}`);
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

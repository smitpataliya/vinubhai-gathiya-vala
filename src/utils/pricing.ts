import type { CartItem, FarsanProduct, PacketWeight } from '@/types/farsan';

export const PRICE_ON_REQUEST_LABEL = 'Price on Request';

const indianRupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Format a whole-rupee amount for display, e.g. 1250 becomes "₹1,250". */
export function formatInr(amountInRupees: number): string {
  return indianRupeeFormatter.format(amountInRupees);
}

/**
 * Look up the owner-confirmed price for a product at a packet weight.
 * Returns undefined when no price has been set, so callers can fall back to "Price on Request".
 */
export function getUnitPriceInr(
  farsanProduct: FarsanProduct,
  packetWeight: PacketWeight
): number | undefined {
  const priceInRupees = farsanProduct.pricesByWeight?.[packetWeight];
  return typeof priceInRupees === 'number' && priceInRupees > 0 ? priceInRupees : undefined;
}

/**
 * Build the customer-facing price text for a product and packet weight, for example
 * "₹120 / 250g". Returns the supplied "price on request" text (already translated by the caller)
 * when no price is confirmed. Never invents a price.
 */
export function formatProductPriceLabel(
  farsanProduct: FarsanProduct | undefined,
  packetWeight: PacketWeight,
  priceOnRequestLabel: string
): string {
  if (!farsanProduct) return priceOnRequestLabel;
  const unitPriceInr = getUnitPriceInr(farsanProduct, packetWeight);
  return unitPriceInr === undefined
    ? priceOnRequestLabel
    : `${formatInr(unitPriceInr)} / ${packetWeight}`;
}

/** Total for one bag line, or undefined when that line has no confirmed price. */
export function calculateLineTotalInr(cartItem: CartItem): number | undefined {
  return cartItem.unitPriceInr === undefined
    ? undefined
    : cartItem.unitPriceInr * cartItem.quantity;
}

/**
 * Sum the bag. Returns null when the bag is empty or ANY line is unpriced, because showing a partial
 * total would understate what the customer owes.
 */
export function calculateCartSubtotalInr(cartItems: CartItem[]): number | null {
  if (cartItems.length === 0) return null;
  let runningTotalInr = 0;
  for (const cartItem of cartItems) {
    const lineTotalInr = calculateLineTotalInr(cartItem);
    if (lineTotalInr === undefined) return null;
    runningTotalInr += lineTotalInr;
  }
  return runningTotalInr;
}

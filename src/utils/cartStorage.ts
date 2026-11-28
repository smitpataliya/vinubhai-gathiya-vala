import { findProductById } from '@/data/farsanCatalog';
import { getUnitPriceInr } from '@/utils/pricing';
import type { CartItem } from '@/types/farsan';

export const CART_STORAGE_KEY = 'vgv_cart_v2';
export const MAX_QUANTITY_PER_LINE = 50;

/**
 * Validate a cart restored from localStorage against the live catalog so that stale,
 * tampered or malformed entries can never reach the checkout or the WhatsApp message.
 * Drops lines whose product is unknown or whose weight is not sold, rebuilds title and image
 * from the catalog (never trusting stored text), clamps quantity to 1..MAX_QUANTITY_PER_LINE,
 * and merges duplicate product/weight lines. Returns an empty cart for any non-array input.
 */
export function sanitizeStoredCartItems(storedValue: unknown): CartItem[] {
  if (!Array.isArray(storedValue)) return [];

  const sanitizedItems: CartItem[] = [];
  for (const storedEntry of storedValue) {
    if (typeof storedEntry !== 'object' || storedEntry === null) continue;
    const candidateEntry = storedEntry as Partial<Record<keyof CartItem, unknown>>;
    if (typeof candidateEntry.productId !== 'string') continue;

    const matchedProduct = findProductById(candidateEntry.productId);
    if (!matchedProduct) continue;

    const matchedWeight = matchedProduct.availableWeights.find(
      (weightOption) => weightOption === candidateEntry.size
    );
    if (!matchedWeight) continue;

    const storedQuantity = Number(candidateEntry.quantity);
    if (!Number.isFinite(storedQuantity) || storedQuantity < 1) continue;
    const clampedQuantity = Math.min(Math.floor(storedQuantity), MAX_QUANTITY_PER_LINE);

    const duplicateLine = sanitizedItems.find(
      (sanitizedItem) =>
        sanitizedItem.productId === matchedProduct.id && sanitizedItem.size === matchedWeight
    );
    if (duplicateLine) {
      duplicateLine.quantity = Math.min(
        duplicateLine.quantity + clampedQuantity,
        MAX_QUANTITY_PER_LINE
      );
      continue;
    }

    sanitizedItems.push({
      productId: matchedProduct.id,
      title: matchedProduct.title,
      size: matchedWeight,
      quantity: clampedQuantity,
      imageUrl: matchedProduct.imageUrl,
      unitPriceInr: getUnitPriceInr(matchedProduct, matchedWeight),
    });
  }
  return sanitizedItems;
}

/**
 * Read the persisted shopping bag from localStorage. Returns an empty bag when nothing is stored,
 * the JSON is malformed, or storage is unavailable (private mode / blocked cookies).
 */
export function loadPersistedCartItems(): CartItem[] {
  try {
    const rawSavedCart = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!rawSavedCart) return [];
    return sanitizeStoredCartItems(JSON.parse(rawSavedCart));
  } catch {
    return [];
  }
}

/**
 * Persist the shopping bag to localStorage. Silently ignores quota or private-mode failures
 * because the bag still works in memory for the current session.
 */
export function persistCartItems(cartItems: CartItem[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  } catch {
    // Storage may be full or blocked; the in-memory bag remains usable.
  }
}

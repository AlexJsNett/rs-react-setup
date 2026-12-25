import type { CartItem } from './cartSlice';

export const CART_STORAGE_KEY = 'mini-shop:cart';

function isCartItem(value: unknown): value is CartItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'productId' in value &&
    typeof value.productId === 'number' &&
    'quantity' in value &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1
  );
}

/** Checks data read from localStorage, which may be old, edited or broken. */
export function readPersistedItems(value: unknown): CartItem[] | null {
  if (typeof value !== 'object' || value === null || !('items' in value)) {
    return null;
  }
  const { items } = value;
  if (!Array.isArray(items) || !items.every((item) => isCartItem(item))) {
    return null;
  }
  return items;
}

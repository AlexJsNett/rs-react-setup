import type { ShopState } from './shopStore';

/** Number of items in the cart (sum of quantities). Needs no product data. */
export function selectCartCount(state: ShopState): number {
  return state.items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Cart total, or null while it cannot be known: some cart item has no product yet
 * (products are loading or failed). The UI decides what to show for null.
 */
export function selectCartTotal(state: ShopState): number | null {
  let total = 0;
  for (const item of state.items) {
    const product = state.products.find((candidate) => candidate.id === item.productId);
    if (!product) {
      return null;
    }
    total += product.price * item.quantity;
  }
  return Math.round(total * 100) / 100;
}

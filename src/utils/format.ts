export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}

/** Label for a value that depends on products: a price, loading, or unavailable after an error. */
export function formatPriceLabel(value: number | null, productsFailed: boolean): string {
  if (value !== null) {
    return formatPrice(value);
  }
  return productsFailed ? 'unavailable' : 'Loading…';
}

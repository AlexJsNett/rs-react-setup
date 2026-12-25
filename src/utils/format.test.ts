import { formatPrice, formatPriceLabel } from './format';

describe('formatPrice', () => {
  it('formats with a dollar sign and two decimals', () => {
    expect(formatPrice(5)).toBe('$5.00');
    expect(formatPrice(109.95)).toBe('$109.95');
  });
});

describe('formatPriceLabel', () => {
  it('shows the price when it is known', () => {
    expect(formatPriceLabel(12.5, false)).toBe('$12.50');
  });

  it('shows Loading… when unknown and products have not failed', () => {
    expect(formatPriceLabel(null, false)).toBe('Loading…');
  });

  it('shows unavailable when unknown and products failed', () => {
    expect(formatPriceLabel(null, true)).toBe('unavailable');
  });
});

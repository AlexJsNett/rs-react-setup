import { sampleProducts } from '../test-utils';
import { selectCartCount, selectCartTotal } from './selectors';
import { useShopStore } from './shopStore';

function setShop(items: { productId: number; quantity: number }[], withProducts: boolean) {
  useShopStore.setState({ items, products: withProducts ? sampleProducts : [] });
  return useShopStore.getState();
}

describe('selectCartCount', () => {
  it('is 0 for an empty cart', () => {
    expect(selectCartCount(setShop([], false))).toBe(0);
  });

  it('sums the quantities and works without products', () => {
    const state = setShop(
      [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 3 },
      ],
      false,
    );
    expect(selectCartCount(state)).toBe(5);
  });
});

describe('selectCartTotal', () => {
  it('is 0 for an empty cart', () => {
    expect(selectCartTotal(setShop([], true))).toBe(0);
  });

  it('multiplies price by quantity and rounds to cents', () => {
    const state = setShop(
      [
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 2 },
      ],
      true,
    );
    expect(selectCartTotal(state)).toBe(154.55);
  });

  it('is null while a cart item has no product yet', () => {
    expect(selectCartTotal(setShop([{ productId: 1, quantity: 1 }], false))).toBeNull();
  });
});

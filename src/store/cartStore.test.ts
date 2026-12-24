import { useCartStore } from './cartStore';

describe('cart store', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('starts empty', () => {
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('adds a new product with quantity 1', () => {
    useCartStore.getState().addItem(7);
    expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 1 }]);
  });

  it('adds 1 to the quantity of a product already in the cart', () => {
    useCartStore.getState().addItem(7);
    useCartStore.getState().addItem(7);
    expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 2 }]);
  });

  it('does not mutate the previous items array', () => {
    useCartStore.getState().addItem(1);
    const before = useCartStore.getState().items;
    useCartStore.getState().addItem(1);
    expect(before).toEqual([{ productId: 1, quantity: 1 }]);
    expect(useCartStore.getState().items).not.toBe(before);
  });

  it('removes a product', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().addItem(2);
    useCartStore.getState().removeItem(1);
    expect(useCartStore.getState().items).toEqual([{ productId: 2, quantity: 1 }]);
  });
});

describe('cart store quantity', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('sets the quantity of a product in the cart', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().setQuantity(1, 5);
    expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 5 }]);
  });

  it('ignores a quantity below 1 and keeps the item as it was', () => {
    useCartStore.getState().addItem(1);
    useCartStore.getState().setQuantity(1, 0);
    useCartStore.getState().setQuantity(1, -3);
    expect(useCartStore.getState().items).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('ignores a quantity for a product that is not in the cart', () => {
    useCartStore.getState().setQuantity(9, 3);
    expect(useCartStore.getState().items).toEqual([]);
  });
});

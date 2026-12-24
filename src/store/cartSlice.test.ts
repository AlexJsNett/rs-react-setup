import { useShopStore } from './shopStore';

describe('cart store', () => {
  beforeEach(() => {
    useShopStore.setState({ items: [] });
  });

  it('starts empty', () => {
    expect(useShopStore.getState().items).toEqual([]);
  });

  it('adds a new product with quantity 1', () => {
    useShopStore.getState().addItem(7);
    expect(useShopStore.getState().items).toEqual([{ productId: 7, quantity: 1 }]);
  });

  it('adds 1 to the quantity of a product already in the cart', () => {
    useShopStore.getState().addItem(7);
    useShopStore.getState().addItem(7);
    expect(useShopStore.getState().items).toEqual([{ productId: 7, quantity: 2 }]);
  });

  it('does not mutate the previous items array', () => {
    useShopStore.getState().addItem(1);
    const before = useShopStore.getState().items;
    useShopStore.getState().addItem(1);
    expect(before).toEqual([{ productId: 1, quantity: 1 }]);
    expect(useShopStore.getState().items).not.toBe(before);
  });

  it('removes a product', () => {
    useShopStore.getState().addItem(1);
    useShopStore.getState().addItem(2);
    useShopStore.getState().removeItem(1);
    expect(useShopStore.getState().items).toEqual([{ productId: 2, quantity: 1 }]);
  });
});

describe('cart store quantity', () => {
  beforeEach(() => {
    useShopStore.setState({ items: [] });
  });

  it('sets the quantity of a product in the cart', () => {
    useShopStore.getState().addItem(1);
    useShopStore.getState().setQuantity(1, 5);
    expect(useShopStore.getState().items).toEqual([{ productId: 1, quantity: 5 }]);
  });

  it('ignores a quantity below 1 and keeps the item as it was', () => {
    useShopStore.getState().addItem(1);
    useShopStore.getState().setQuantity(1, 0);
    useShopStore.getState().setQuantity(1, -3);
    expect(useShopStore.getState().items).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('ignores a quantity for a product that is not in the cart', () => {
    useShopStore.getState().setQuantity(9, 3);
    expect(useShopStore.getState().items).toEqual([]);
  });
});

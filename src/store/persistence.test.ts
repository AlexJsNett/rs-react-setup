import { CART_STORAGE_KEY } from './persistedCart';
import { useShopStore } from './shopStore';

function saved(): unknown {
  const raw = localStorage.getItem(CART_STORAGE_KEY);
  return raw === null ? null : JSON.parse(raw);
}

describe('cart persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    useShopStore.setState({ items: [], status: 'idle', products: [], error: null });
  });

  it('saves only the cart items to localStorage', () => {
    useShopStore.getState().addItem(4);
    const data = saved();
    expect(data).toMatchObject({ state: { items: [{ productId: 4, quantity: 1 }] } });
    expect(JSON.stringify(data)).not.toContain('products');
    expect(JSON.stringify(data)).not.toContain('status');
  });

  it('restores the cart after a reload', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { items: [{ productId: 7, quantity: 3 }] }, version: 0 }),
    );
    await useShopStore.persist.rehydrate();
    expect(useShopStore.getState().items).toEqual([{ productId: 7, quantity: 3 }]);
  });

  it('ignores saved data with the wrong shape', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { items: [{ productId: 'x', quantity: 0 }] }, version: 0 }),
    );
    await useShopStore.persist.rehydrate();
    expect(useShopStore.getState().items).toEqual([]);
  });

  it('ignores saved data that is not valid JSON', async () => {
    localStorage.setItem(CART_STORAGE_KEY, '{broken');
    await useShopStore.persist.rehydrate();
    expect(useShopStore.getState().items).toEqual([]);
  });
});

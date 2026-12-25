import * as api from '../api/products';
import { sampleProducts } from '../test-utils';
import { useShopStore } from './shopStore';

describe('products store', () => {
  beforeEach(() => {
    useShopStore.setState({ status: 'idle', products: [], error: null });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts idle and empty', () => {
    const state = useShopStore.getState();
    expect([state.status, state.products, state.error]).toEqual(['idle', [], null]);
  });

  it('is loading while the request runs, then success with the products', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    const promise = useShopStore.getState().loadProducts();
    expect(useShopStore.getState().status).toBe('loading');
    await promise;
    expect(useShopStore.getState().status).toBe('success');
    expect(useShopStore.getState().products).toEqual(sampleProducts);
  });

  it('stores the error message when the request fails', async () => {
    vi.spyOn(api, 'fetchProducts').mockRejectedValue(new Error('Request failed (500)'));
    await useShopStore.getState().loadProducts();
    expect(useShopStore.getState().status).toBe('error');
    expect(useShopStore.getState().error).toBe('Request failed (500)');
  });

  it('does not fetch again when products are already loaded', async () => {
    const spy = vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    await useShopStore.getState().loadProducts();
    await useShopStore.getState().loadProducts();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('can retry after an error', async () => {
    const spy = vi.spyOn(api, 'fetchProducts');
    spy.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce(sampleProducts);
    await useShopStore.getState().loadProducts();
    await useShopStore.getState().loadProducts();
    expect(useShopStore.getState().status).toBe('success');
    expect(useShopStore.getState().error).toBeNull();
  });
});

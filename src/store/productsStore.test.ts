import * as api from '../api/products';
import { sampleProducts } from '../test-utils';
import { useProductsStore } from './productsStore';

describe('products store', () => {
  beforeEach(() => {
    useProductsStore.setState({ status: 'idle', products: [], error: null });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts idle and empty', () => {
    const state = useProductsStore.getState();
    expect([state.status, state.products, state.error]).toEqual(['idle', [], null]);
  });

  it('is loading while the request runs, then success with the products', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    const promise = useProductsStore.getState().loadProducts();
    expect(useProductsStore.getState().status).toBe('loading');
    await promise;
    expect(useProductsStore.getState().status).toBe('success');
    expect(useProductsStore.getState().products).toEqual(sampleProducts);
  });

  it('stores the error message when the request fails', async () => {
    vi.spyOn(api, 'fetchProducts').mockRejectedValue(new Error('Request failed (500)'));
    await useProductsStore.getState().loadProducts();
    expect(useProductsStore.getState().status).toBe('error');
    expect(useProductsStore.getState().error).toBe('Request failed (500)');
  });

  it('does not fetch again when products are already loaded', async () => {
    const spy = vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    await useProductsStore.getState().loadProducts();
    await useProductsStore.getState().loadProducts();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('can retry after an error', async () => {
    const spy = vi.spyOn(api, 'fetchProducts');
    spy.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce(sampleProducts);
    await useProductsStore.getState().loadProducts();
    await useProductsStore.getState().loadProducts();
    expect(useProductsStore.getState().status).toBe('success');
    expect(useProductsStore.getState().error).toBeNull();
  });
});

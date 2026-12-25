import { StrictMode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import * as api from '../api/products';
import { useShopStore } from '../store/shopStore';
import { sampleProducts } from '../test-utils';
import { useProducts } from './useProducts';

describe('useProducts', () => {
  beforeEach(() => {
    useShopStore.setState({ status: 'idle', products: [], error: null });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads the products on mount', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    const { result } = renderHook(() => useProducts());
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
    expect(result.current.products).toEqual(sampleProducts);
  });

  it('sends one request in StrictMode, where effects run twice', async () => {
    const spy = vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    const { result } = renderHook(() => useProducts(), { wrapper: StrictMode });
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('reports an error and can retry', async () => {
    const spy = vi.spyOn(api, 'fetchProducts');
    spy
      .mockRejectedValueOnce(new Error('Request failed (500)'))
      .mockResolvedValueOnce(sampleProducts);
    const { result } = renderHook(() => useProducts());
    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.error).toBe('Request failed (500)');
    await result.current.retry();
    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });
  });
});

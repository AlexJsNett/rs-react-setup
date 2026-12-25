import type { StateCreator } from 'zustand';
import { fetchProducts } from '../api/products';
import type { Product } from '../types';
import type { ShopState } from './shopStore';

type ProductsStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ProductsSlice {
  status: ProductsStatus;
  products: Product[];
  error: string | null;
  loadProducts: () => Promise<void>;
}

export const createProductsSlice: StateCreator<
  ShopState,
  [['zustand/persist', unknown]],
  [],
  ProductsSlice
> = (set, get) => ({
  status: 'idle',
  products: [],
  error: null,

  loadProducts: async () => {
    const { status } = get();
    if (status === 'loading' || status === 'success') {
      return;
    }
    set({ status: 'loading', error: null });
    try {
      const products = await fetchProducts();
      set({ status: 'success', products });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not load products';
      set({ status: 'error', error: message });
    }
  },
});

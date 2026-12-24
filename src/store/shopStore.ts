import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createCartSlice } from './cartSlice';
import type { CartSlice } from './cartSlice';
import { CART_STORAGE_KEY, readPersistedItems } from './persistedCart';
import { createProductsSlice } from './productsSlice';
import type { ProductsSlice } from './productsSlice';

export type ShopState = CartSlice & ProductsSlice;

export const useShopStore = create<ShopState>()(
  persist(
    (...args) => ({
      ...createProductsSlice(...args),
      ...createCartSlice(...args),
    }),
    {
      name: CART_STORAGE_KEY,
      // Only the cart is saved. Products are fetched again, and status/error must not outlive a reload.
      partialize: (state) => ({ items: state.items }),
      // Bad data in localStorage is ignored; the cart then starts empty.
      merge: (persisted, current) => {
        const items = readPersistedItems(persisted);
        return items ? { ...current, items } : current;
      },
    },
  ),
);

import { create } from 'zustand';
import { createCartSlice } from './cartSlice';
import type { CartSlice } from './cartSlice';
import { createProductsSlice } from './productsSlice';
import type { ProductsSlice } from './productsSlice';

export type ShopState = CartSlice & ProductsSlice;

export const useShopStore = create<ShopState>()((...args) => ({
  ...createProductsSlice(...args),
  ...createCartSlice(...args),
}));

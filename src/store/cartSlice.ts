import type { StateCreator } from 'zustand';
import type { ShopState } from './shopStore';

export interface CartItem {
  productId: number;
  quantity: number;
}

export interface CartSlice {
  items: CartItem[];
  addItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
}

export const createCartSlice: StateCreator<
  ShopState,
  [['zustand/persist', unknown]],
  [],
  CartSlice
> = (set) => ({
  items: [],

  addItem: (productId) => {
    set((state) => {
      const exists = state.items.some((item) => item.productId === productId);
      if (!exists) {
        return { items: [...state.items, { productId, quantity: 1 }] };
      }
      return {
        items: state.items.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      };
    });
  },

  removeItem: (productId) => {
    set((state) => ({ items: state.items.filter((item) => item.productId !== productId) }));
  },

  setQuantity: (productId, quantity) => {
    if (quantity < 1) {
      return;
    }
    set((state) => ({
      items: state.items.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    }));
  },
});

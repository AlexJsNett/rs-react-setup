import { create } from 'zustand';

export interface CartItem {
  productId: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
}

export const useCartStore = create<CartState>()((set) => ({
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
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((item) => item.productId !== productId) };
      }
      return {
        items: state.items.map((item) =>
          item.productId === productId ? { ...item, quantity } : item,
        ),
      };
    });
  },
}));

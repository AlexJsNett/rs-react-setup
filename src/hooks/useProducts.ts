import { useEffect } from 'react';
import { useShopStore } from '../store/shopStore';

/** Loads products on mount (once, thanks to the status check in the store) and returns their state. */
export function useProducts() {
  const status = useShopStore((state) => state.status);
  const products = useShopStore((state) => state.products);
  const error = useShopStore((state) => state.error);
  const loadProducts = useShopStore((state) => state.loadProducts);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return { status, products, error, retry: loadProducts };
}

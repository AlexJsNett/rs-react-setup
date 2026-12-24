import { Link } from '@tanstack/react-router';
import { useProducts } from '../hooks/useProducts';
import { selectCartCount, selectCartTotal } from '../store/selectors';
import { useShopStore } from '../store/shopStore';

export function CartFlyout() {
  const { status } = useProducts();
  const count = useShopStore(selectCartCount);
  const total = useShopStore(selectCartTotal);

  let totalLabel = 'Loading…';
  if (total !== null) {
    totalLabel = `$${total.toFixed(2)}`;
  } else if (status === 'error') {
    totalLabel = 'unavailable';
  }

  return (
    <aside className="cart-flyout" aria-label="Cart summary" aria-live="polite">
      <p>Items: {count}</p>
      <p>Total: {totalLabel}</p>
      <Link to="/cart">View cart</Link>
    </aside>
  );
}

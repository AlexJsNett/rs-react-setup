import { Link } from '@tanstack/react-router';
import { useProducts } from '../hooks/useProducts';
import { selectCartCount, selectCartTotal } from '../store/selectors';
import { useShopStore } from '../store/shopStore';
import { formatPriceLabel } from '../utils/format';

export function CartFlyout() {
  const { status } = useProducts();
  const count = useShopStore(selectCartCount);
  const total = useShopStore(selectCartTotal);

  return (
    <aside className="cart-flyout" aria-label="Cart summary" aria-live="polite">
      <div className="cart-flyout__inner container">
        <p>Items: {count}</p>
        <p>Total: {formatPriceLabel(total, status === 'error')}</p>
        <Link to="/cart">View cart</Link>
      </div>
    </aside>
  );
}

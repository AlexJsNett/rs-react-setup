import { useShallow } from 'zustand/react/shallow';
import { useProducts } from '../hooks/useProducts';
import { selectCartTotal } from '../store/selectors';
import { useShopStore } from '../store/shopStore';
import { formatPriceLabel } from '../utils/format';
import { CartRow } from './CartRow';

export function CartPage() {
  const { status, error, retry } = useProducts();
  const productIds = useShopStore(useShallow((state) => state.items.map((item) => item.productId)));
  const total = useShopStore(selectCartTotal);

  return (
    <section aria-label="Cart page">
      <h2>Cart</h2>
      {status === 'error' && (
        <div>
          <p role="alert">{error ?? 'Could not load prices.'}</p>
          <button
            type="button"
            onClick={() => {
              void retry();
            }}
          >
            Retry
          </button>
          <p>If it keeps failing, reload the page.</p>
        </div>
      )}
      {productIds.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <ul>
          {productIds.map((productId) => (
            <CartRow key={productId} productId={productId} />
          ))}
        </ul>
      )}
      <p>Total: {formatPriceLabel(total, status === 'error')}</p>
    </section>
  );
}

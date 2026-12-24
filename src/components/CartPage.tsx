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
        <div className="notice">
          <p role="alert">{error ?? 'Could not load prices.'}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              void retry();
            }}
          >
            Retry
          </button>
          <p>If it keeps failing, reload the page.</p>
        </div>
      )}
      <div className="cart-layout">
        {productIds.length === 0 ? (
          <p className="notice">Your cart is empty.</p>
        ) : (
          <ul className="cart-list">
            {productIds.map((productId) => (
              <CartRow key={productId} productId={productId} />
            ))}
          </ul>
        )}
        <div className="cart-summary">
          <p className="cart-total">Total: {formatPriceLabel(total, status === 'error')}</p>
        </div>
      </div>
    </section>
  );
}

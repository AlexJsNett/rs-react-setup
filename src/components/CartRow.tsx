import { useShopStore } from '../store/shopStore';
import { formatPriceLabel } from '../utils/format';

interface CartRowProps {
  productId: number;
}

interface CartRowControlsProps {
  productId: number;
  title: string;
  quantity: number;
}

function CartRowControls({ productId, title, quantity }: CartRowControlsProps) {
  const setQuantity = useShopStore((state) => state.setQuantity);
  const removeItem = useShopStore((state) => state.removeItem);

  return (
    <div className="cart-row__controls">
      <button
        type="button"
        className="btn-icon"
        aria-label={`Decrease quantity of ${title}`}
        disabled={quantity <= 1}
        onClick={() => {
          setQuantity(productId, quantity - 1);
        }}
      >
        −
      </button>
      <span className="cart-row__quantity">Quantity: {quantity}</span>
      <button
        type="button"
        className="btn-icon"
        aria-label={`Increase quantity of ${title}`}
        onClick={() => {
          setQuantity(productId, quantity + 1);
        }}
      >
        +
      </button>
      <button
        type="button"
        className="btn-icon btn-danger"
        aria-label={`Remove ${title}`}
        onClick={() => {
          removeItem(productId);
        }}
      >
        ×
      </button>
    </div>
  );
}

export function CartRow({ productId }: CartRowProps) {
  const item = useShopStore((state) => state.items.find((entry) => entry.productId === productId));
  const product = useShopStore((state) => state.products.find((entry) => entry.id === productId));
  const productsFailed = useShopStore((state) => state.status === 'error');

  if (!item) {
    return null;
  }

  const title = product?.title ?? `Product #${productId}`;
  const lineTotal = product ? product.price * item.quantity : null;

  return (
    <li className="cart-row" aria-label={title}>
      <h3>{title}</h3>
      <p className="cart-row__price">Price: {formatPriceLabel(lineTotal, productsFailed)}</p>
      <CartRowControls productId={productId} title={title} quantity={item.quantity} />
    </li>
  );
}

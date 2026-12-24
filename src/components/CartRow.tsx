import { useShopStore } from '../store/shopStore';
import { formatPriceLabel } from '../utils/format';

interface CartRowProps {
  productId: number;
}

export function CartRow({ productId }: CartRowProps) {
  const item = useShopStore((state) => state.items.find((entry) => entry.productId === productId));
  const product = useShopStore((state) => state.products.find((entry) => entry.id === productId));
  const productsFailed = useShopStore((state) => state.status === 'error');
  const setQuantity = useShopStore((state) => state.setQuantity);
  const removeItem = useShopStore((state) => state.removeItem);

  if (!item) {
    return null;
  }

  const title = product?.title ?? `Product #${productId}`;
  const lineTotal = product ? product.price * item.quantity : null;

  return (
    <li aria-label={title}>
      <h3>{title}</h3>
      <p>Price: {formatPriceLabel(lineTotal, productsFailed)}</p>
      <button
        type="button"
        aria-label={`Decrease quantity of ${title}`}
        disabled={item.quantity <= 1}
        onClick={() => {
          setQuantity(productId, item.quantity - 1);
        }}
      >
        −
      </button>
      <span>Quantity: {item.quantity}</span>
      <button
        type="button"
        aria-label={`Increase quantity of ${title}`}
        onClick={() => {
          setQuantity(productId, item.quantity + 1);
        }}
      >
        +
      </button>
      <button
        type="button"
        aria-label={`Remove ${title}`}
        onClick={() => {
          removeItem(productId);
        }}
      >
        ×
      </button>
    </li>
  );
}

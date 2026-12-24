import { useShopStore } from '../store/shopStore';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useShopStore((state) => state.addItem);

  return (
    <article className="product-card" aria-label={product.title}>
      <img src={product.image} alt="" width={160} height={160} loading="lazy" />
      <h2>{product.title}</h2>
      <p className="price">${product.price.toFixed(2)}</p>
      <button
        type="button"
        className="btn-primary"
        aria-label={`Add ${product.title} to cart`}
        onClick={() => {
          addItem(product.id);
        }}
      >
        Add to cart
      </button>
    </article>
  );
}

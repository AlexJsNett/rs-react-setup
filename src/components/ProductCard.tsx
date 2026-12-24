import { useShopStore } from '../store/shopStore';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useShopStore((state) => state.addItem);

  return (
    <article aria-label={product.title}>
      <img src={product.image} alt="" width={120} height={120} />
      <h2>{product.title}</h2>
      <p>${product.price.toFixed(2)}</p>
      <button
        type="button"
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

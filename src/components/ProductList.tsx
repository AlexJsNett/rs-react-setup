import { useProducts } from '../hooks/useProducts';
import { ProductCard } from './ProductCard';

export function ProductList() {
  const { status, products, error, retry } = useProducts();

  if (status === 'error') {
    return (
      <section aria-label="Products">
        <p role="alert">{error ?? 'Could not load products.'}</p>
        <button
          type="button"
          onClick={() => {
            void retry();
          }}
        >
          Retry
        </button>
        <p>If it keeps failing, reload the page.</p>
      </section>
    );
  }

  if (status !== 'success') {
    return <output>Loading products…</output>;
  }

  return (
    <section aria-label="Products">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}

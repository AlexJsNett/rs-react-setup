import type { Product } from '../types';

export const PRODUCTS_URL = 'https://fakestoreapi.com/products';

function isProduct(value: unknown): value is Product {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    'description' in value &&
    typeof value.description === 'string' &&
    'category' in value &&
    typeof value.category === 'string' &&
    'image' in value &&
    typeof value.image === 'string'
  );
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL, { signal });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every((item) => isProduct(item))) {
    throw new Error('Unexpected products response');
  }
  return data;
}

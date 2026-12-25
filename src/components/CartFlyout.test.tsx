import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../api/products';
import { createAppRouter } from '../router';
import { useShopStore } from '../store/shopStore';
import { ThemeProvider } from '../theme/ThemeProvider';
import { sampleProducts } from '../test-utils';
import type { Product } from '../types';

function renderAt(path: string) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }));
  render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('CartFlyout', () => {
  beforeEach(() => {
    useShopStore.setState({ status: 'idle', products: [], error: null, items: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts with 0 items and a total of $0.00', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    renderAt('/');
    const flyout = await screen.findByRole('complementary', { name: 'Cart summary' });
    expect(flyout).toHaveTextContent('Items: 0');
    expect(flyout).toHaveTextContent('Total: $0.00');
  });

  it('updates the count and the total when a product is added', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    renderAt('/');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Add Backpack to cart' }));
    await user.click(screen.getByRole('button', { name: 'Add T-Shirt to cart' }));
    const flyout = screen.getByRole('complementary', { name: 'Cart summary' });
    expect(flyout).toHaveTextContent('Items: 2');
    expect(flyout).toHaveTextContent('Total: $132.25');
  });

  it('stays on screen and keeps its numbers after navigating to the cart page', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    renderAt('/');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Add Backpack to cart' }));
    await user.click(screen.getByRole('link', { name: 'View cart' }));
    expect(await screen.findByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Cart summary' })).toHaveTextContent(
      'Items: 1',
    );
  });
});

describe('CartFlyout price states', () => {
  beforeEach(() => {
    useShopStore.setState({ status: 'idle', products: [], error: null, items: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows Loading… for the total while the products load', async () => {
    useShopStore.setState({ items: [{ productId: 1, quantity: 1 }] });
    vi.spyOn(api, 'fetchProducts').mockImplementation(
      () =>
        new Promise<Product[]>(() => {
          // never settles: the products stay in the loading state for this test
        }),
    );
    renderAt('/cart');
    const flyout = await screen.findByRole('complementary', { name: 'Cart summary' });
    expect(flyout).toHaveTextContent('Total: Loading…');
  });

  it('shows the total as unavailable when the products fail to load', async () => {
    useShopStore.setState({ items: [{ productId: 1, quantity: 1 }] });
    vi.spyOn(api, 'fetchProducts').mockRejectedValue(new Error('boom'));
    renderAt('/cart');
    await screen.findByRole('alert');
    expect(screen.getByRole('complementary', { name: 'Cart summary' })).toHaveTextContent(
      'Total: unavailable',
    );
  });
});

import { RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from './api/products';
import { createAppRouter } from './router';
import { useShopStore } from './store/shopStore';
import { ThemeProvider } from './theme/ThemeProvider';
import { sampleProducts } from './test-utils';

function renderAt(path: string) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [path] }));
  render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

describe('routes', () => {
  beforeEach(() => {
    useShopStore.setState({ status: 'idle', products: [], error: null, items: [] });
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the products at /', async () => {
    renderAt('/');
    expect(await screen.findByRole('article', { name: 'Backpack' })).toBeInTheDocument();
  });

  it('shows the cart page at /cart', async () => {
    renderAt('/cart');
    expect(await screen.findByRole('heading', { name: 'Cart' })).toBeInTheDocument();
  });

  it('keeps the layout and navigates with the links', async () => {
    renderAt('/');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('link', { name: 'Cart' }));
    expect(await screen.findByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mini-shop' })).toBeInTheDocument();
  });
});

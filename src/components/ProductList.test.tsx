import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../api/products';
import { useShopStore } from '../store/shopStore';
import { sampleProducts } from '../test-utils';
import { ProductList } from './ProductList';

describe('ProductList', () => {
  beforeEach(() => {
    useShopStore.setState({ status: 'idle', products: [], error: null, items: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows loading, then the products', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    render(<ProductList />);
    expect(screen.getByText('Loading products…')).toBeInTheDocument();
    expect(await screen.findByRole('article', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'T-Shirt' })).toBeInTheDocument();
  });

  it('shows the error with a Retry button and a reload hint, and retries', async () => {
    const spy = vi.spyOn(api, 'fetchProducts');
    spy
      .mockRejectedValueOnce(new Error('Request failed (500)'))
      .mockResolvedValueOnce(sampleProducts);
    render(<ProductList />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Request failed (500)');
    expect(screen.getByText(/reload the page/iu)).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('article', { name: 'Backpack' })).toBeInTheDocument();
  });
});

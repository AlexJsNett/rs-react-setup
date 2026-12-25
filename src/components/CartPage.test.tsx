import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as api from '../api/products';
import { useShopStore } from '../store/shopStore';
import { sampleProducts } from '../test-utils';
import { CartPage } from './CartPage';

describe('CartPage', () => {
  beforeEach(() => {
    useShopStore.setState({ status: 'idle', products: [], error: null, items: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('says the cart is empty', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    render(<CartPage />);
    expect(await screen.findByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getByText('Total: $0.00')).toBeInTheDocument();
  });

  it('shows a row for each item and the total', async () => {
    useShopStore.setState({
      items: [
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 2 },
      ],
    });
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    render(<CartPage />);
    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'T-Shirt' })).toBeInTheDocument();
    expect(await screen.findByText('Total: $154.55')).toBeInTheDocument();
  });

  it('removes a row and updates the total', async () => {
    useShopStore.setState({ items: [{ productId: 1, quantity: 1 }] });
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    render(<CartPage />);
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Remove Backpack' }));
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getByText('Total: $0.00')).toBeInTheDocument();
  });
});

describe('CartPage when products fail', () => {
  beforeEach(() => {
    useShopStore.setState({
      status: 'idle',
      products: [],
      error: null,
      items: [{ productId: 1, quantity: 2 }],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the quantity, shows unavailable, a Retry button and the reload hint', async () => {
    vi.spyOn(api, 'fetchProducts').mockRejectedValue(new Error('Request failed (500)'));
    render(<CartPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Request failed (500)');
    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.getByText('Total: unavailable')).toBeInTheDocument();
    expect(screen.getByText(/reload the page/iu)).toBeInTheDocument();
  });

  it('shows the real prices after Retry succeeds', async () => {
    const spy = vi.spyOn(api, 'fetchProducts');
    spy.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce(sampleProducts);
    render(<CartPage />);
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Total: $219.90')).toBeInTheDocument();
  });
});

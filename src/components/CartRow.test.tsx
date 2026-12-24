import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useShopStore } from '../store/shopStore';
import { sampleProducts } from '../test-utils';
import { CartRow } from './CartRow';

function setCart(
  quantity: number,
  withProducts = true,
  status: 'success' | 'error' | 'loading' = 'success',
) {
  useShopStore.setState({
    items: [{ productId: 2, quantity }],
    products: withProducts ? sampleProducts : [],
    status,
  });
}

describe('CartRow', () => {
  it('shows the title, quantity and the line price', () => {
    setCart(3);
    render(<CartRow productId={2} />);
    expect(screen.getByRole('heading', { name: 'T-Shirt' })).toBeInTheDocument();
    expect(screen.getByText('Quantity: 3')).toBeInTheDocument();
    expect(screen.getByText('Price: $66.90')).toBeInTheDocument();
  });

  it('changes the quantity with the plus and minus buttons', async () => {
    setCart(2);
    render(<CartRow productId={2} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Increase quantity of T-Shirt' }));
    expect(screen.getByText('Quantity: 3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of T-Shirt' }));
    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
  });

  it('does not allow a quantity below 1', () => {
    setCart(1);
    render(<CartRow productId={2} />);
    expect(screen.getByRole('button', { name: 'Decrease quantity of T-Shirt' })).toBeDisabled();
  });

  it('removes the item with the delete button', async () => {
    setCart(1);
    render(<CartRow productId={2} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Remove T-Shirt' }));
    expect(useShopStore.getState().items).toEqual([]);
  });
});

describe('CartRow without product data', () => {
  it('shows the quantity and Loading… for the price while products load', () => {
    setCart(2, false, 'loading');
    render(<CartRow productId={2} />);
    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.getByText('Price: Loading…')).toBeInTheDocument();
  });

  it('shows unavailable for the price after an error', () => {
    setCart(2, false, 'error');
    render(<CartRow productId={2} />);
    expect(screen.getByText('Price: unavailable')).toBeInTheDocument();
  });
});

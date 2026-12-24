import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useShopStore } from '../store/shopStore';
import { sampleProducts } from '../test-utils';
import { ProductCard } from './ProductCard';

describe('ProductCard', () => {
  beforeEach(() => {
    useShopStore.setState({ items: [] });
  });

  it('shows the title and the price', () => {
    render(<ProductCard product={sampleProducts[0]} />);
    expect(screen.getByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByText('$109.95')).toBeInTheDocument();
  });

  it('adds the product to the cart on click', async () => {
    render(<ProductCard product={sampleProducts[0]} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Add Backpack to cart' }));
    expect(useShopStore.getState().items).toEqual([{ productId: 1, quantity: 1 }]);
  });
});

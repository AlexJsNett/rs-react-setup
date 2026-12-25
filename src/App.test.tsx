import { render, screen } from '@testing-library/react';
import * as api from './api/products';
import { App } from './App';
import { sampleProducts } from './test-utils';

describe('App', () => {
  it('renders the heading and the product list', async () => {
    vi.spyOn(api, 'fetchProducts').mockResolvedValue(sampleProducts);
    render(<App />);
    expect(await screen.findByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
    expect(await screen.findByRole('article', { name: 'Backpack' })).toBeInTheDocument();
  });
});

import { test, expect } from '@playwright/test';

const products = [
  {
    id: 1,
    title: 'Backpack',
    price: 109.95,
    description: 'A bag',
    category: 'bags',
    image: 'https://example.test/a.jpg',
  },
];

test('a user changes the quantity on the cart page and removes the item', async ({ page }) => {
  await page.route('**/fakestoreapi.com/products', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', json: products }),
  );

  await page.goto('/');
  await page.getByRole('button', { name: 'Add Backpack to cart' }).click();
  await page.getByRole('link', { name: 'Cart', exact: true }).click();

  const cartPage = page.getByRole('region', { name: 'Cart page' });
  const minus = cartPage.getByRole('button', { name: 'Decrease quantity of Backpack' });
  await expect(cartPage.getByText('Quantity: 1')).toBeVisible();
  await expect(minus).toBeDisabled();

  await cartPage.getByRole('button', { name: 'Increase quantity of Backpack' }).click();
  await expect(cartPage.getByText('Quantity: 2')).toBeVisible();
  await expect(cartPage.getByText('Total: $219.90')).toBeVisible();

  await minus.click();
  await expect(cartPage.getByText('Quantity: 1')).toBeVisible();

  await cartPage.getByRole('button', { name: 'Remove Backpack' }).click();
  await expect(cartPage.getByText('Your cart is empty.')).toBeVisible();
});

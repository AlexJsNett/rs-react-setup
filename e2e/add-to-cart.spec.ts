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
  {
    id: 2,
    title: 'T-Shirt',
    price: 22.3,
    description: 'A shirt',
    category: 'clothes',
    image: 'https://example.test/b.jpg',
  },
];

test('a user adds products to the cart and sees the count and the total', async ({ page }) => {
  await page.route('**/fakestoreapi.com/products', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', json: products }),
  );

  await page.goto('/');
  const flyout = page.getByRole('complementary', { name: 'Cart summary' });
  await expect(flyout).toContainText('Items: 0');

  await page.getByRole('button', { name: 'Add Backpack to cart' }).click();
  await page.getByRole('button', { name: 'Add T-Shirt to cart' }).click();

  await expect(flyout).toContainText('Items: 2');
  await expect(flyout).toContainText('Total: $132.25');
});

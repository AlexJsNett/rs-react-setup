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

test('the cart stays when the user navigates and after a page reload', async ({ page }) => {
  await page.route('**/fakestoreapi.com/products', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', json: products }),
  );

  await page.goto('/');
  const flyout = page.getByRole('complementary', { name: 'Cart summary' });
  await page.getByRole('button', { name: 'Add Backpack to cart' }).click();
  await expect(flyout).toContainText('Items: 1');

  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible();
  await expect(flyout).toContainText('Items: 1');

  await page.getByRole('link', { name: 'Products' }).click();
  await expect(flyout).toContainText('Items: 1');

  await page.reload();
  await expect(flyout).toContainText('Items: 1');
  await expect(flyout).toContainText('Total: $109.95');
});

import { test, expect } from '@playwright/test';

test('the theme toggle switches the whole app between light and dark', async ({ page }) => {
  await page.route('**/fakestoreapi.com/products', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', json: [] }),
  );

  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

import { test, expect } from '@playwright/test';
import { CatalogPage } from './catalog-page.ts';

let catalog: CatalogPage;

test.beforeEach(async ({ page }) => {
  catalog = new CatalogPage(page);
  await catalog.stubApi();
});

test.describe('pagination', () => {
  test('puts ?page=1 in the URL by default and shows the list', async ({ page }) => {
    await catalog.open('/');
    await catalog.expectPage(1);
    await expect(catalog.items).toHaveCount(20);
    await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();
  });

  test('moves between pages and keeps the URL in sync', async ({ page }) => {
    await catalog.open('/');
    await catalog.next();
    await catalog.expectPage(2);
    await expect(page.getByRole('link', { name: 'Character 21' })).toBeVisible();
    await catalog.previous();
    await catalog.expectPage(1);
  });

  test('back button returns to the previous page', async ({ page }) => {
    await catalog.open('/');
    await catalog.next();
    await catalog.expectPage(2);
    await page.goBack();
    await catalog.expectPage(1);
  });

  test('a shared link opens the same page after reload', async ({ page }) => {
    await catalog.open('/?page=3');
    await catalog.expectPage(3);
    await page.reload();
    await catalog.expectPage(3);
    await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  });
});

test.describe('master-detail', () => {
  test('nothing is selected on first load', async ({ page }) => {
    await catalog.open('/');
    await catalog.expectPage(1);
    await expect(page.getByRole('link', { name: 'Close details' })).toHaveCount(0);
  });

  test('opens a character beside the list and closes it', async ({ page }) => {
    await catalog.open('/?page=2');
    await catalog.openCharacter('Character 25');
    await expect(page).toHaveURL(/\/details\/25\?page=2$/u);
    await expect(catalog.details.getByRole('heading', { name: 'Character 25' })).toBeVisible();
    await expect(catalog.details).toContainText('Citadel of Ricks');
    await expect(catalog.items).toHaveCount(20);

    await page.getByRole('link', { name: 'Close details' }).click();
    await expect(page).toHaveURL(/\/\?page=2$/u);
    await expect(catalog.details.getByRole('heading')).toHaveCount(0);
  });

  test('a direct link to a character opens list and details', async () => {
    await catalog.open('/details/3?page=1');
    await expect(catalog.details.getByRole('heading', { name: 'Character 3' })).toBeVisible();
    await catalog.expectPage(1);
  });
});

test.describe('search', () => {
  test('filters the list, writes ?search= to the URL and resets the page', async ({ page }) => {
    await catalog.open('/?page=3');
    await catalog.expectPage(3);
    await catalog.search('rick');
    await expect(page).toHaveURL(/\?page=1&search=rick$/u);
    await expect(page.getByRole('link', { name: 'rick 1', exact: true })).toBeVisible();
  });

  test('shows an empty state when nothing matches', async ({ page }) => {
    await catalog.open('/');
    await catalog.search('nobody');
    await expect(page).toHaveURL(/search=nobody/u);
    await expect(page.getByText('No characters found.')).toBeVisible();
  });
});

test.describe('about and 404', () => {
  test('About page is reachable from the nav and links to the course', async ({ page }) => {
    await catalog.open('/');
    await page.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about$/u);
    await expect(page.getByRole('link', { name: /rs school react course/iu })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  test('an unknown route shows a 404 with a link back to the app', async ({ page }) => {
    await catalog.open('/no/such/page');
    await expect(page.getByRole('heading', { name: /404/u })).toBeVisible();
    await page.getByRole('link', { name: /back to the catalog/iu }).click();
    await catalog.expectPage(1);
  });
});

import { expect } from '@playwright/test';
import type { Page, Route } from '@playwright/test';

const PER_PAGE = 20;
const PAGES = 3;

function character(id: number, name?: string) {
  return {
    id,
    name: name ?? `Character ${id}`,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    image: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
    origin: { name: 'Earth' },
    location: { name: 'Citadel of Ricks' },
    episode: [],
  };
}

async function fulfill(route: Route, body: unknown, status = 200) {
  await route.fulfill({
    status,
    contentType: 'application/json',
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify(body),
  });
}

/** Page object for the catalog. The Rick & Morty API is stubbed: tests stay offline and stable. */
export class CatalogPage {
  constructor(private readonly page: Page) {}

  async stubApi() {
    await this.page.route('**/rickandmortyapi.com/api/character**', async (route) => {
      const url = new URL(route.request().url());
      const detail = /\/character\/(\d+)$/u.exec(url.pathname);
      if (detail?.[1]) {
        await fulfill(route, character(Number(detail[1])));
        return;
      }
      const name = url.searchParams.get('name');
      if (name === 'nobody') {
        await fulfill(route, { error: 'There is nothing here' }, 404);
        return;
      }
      const page = Number(url.searchParams.get('page') ?? '1');
      const results = Array.from({ length: PER_PAGE }, (_, index) => {
        const id = (page - 1) * PER_PAGE + index + 1;
        return character(id, name ? `${name} ${id}` : undefined);
      });
      await fulfill(route, { info: { count: PER_PAGE * PAGES, pages: PAGES }, results });
    });
  }

  async open(path = '/') {
    await this.page.goto(path);
  }

  get pagination() {
    return this.page.getByRole('navigation', { name: 'Pagination' });
  }

  get items() {
    return this.page.getByRole('region', { name: 'Characters' }).getByRole('listitem');
  }

  get details() {
    return this.page.getByRole('region', { name: 'Details' });
  }

  async next() {
    await this.page.getByRole('button', { name: 'Next' }).click();
  }

  async previous() {
    await this.page.getByRole('button', { name: 'Previous' }).click();
  }

  async search(text: string) {
    await this.page.getByRole('searchbox', { name: 'Search characters' }).fill(text);
    await this.page.getByRole('button', { name: 'Search' }).click();
  }

  async openCharacter(name: string) {
    await this.page.getByRole('link', { name }).click();
  }

  async expectPage(page: number) {
    await expect(this.pagination).toContainText(`Page ${page} of ${PAGES}`);
    await expect(this.page).toHaveURL(new RegExp(`[?&]page=${page}(&|$)`, 'u'));
  }
}

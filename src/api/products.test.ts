import { sampleProducts } from '../test-utils';
import { fetchProducts, PRODUCTS_URL } from './products';

function mockFetch(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('fetchProducts', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the products from the API', async () => {
    const fetchMock = mockFetch({ ok: true, json: () => Promise.resolve(sampleProducts) });
    await expect(fetchProducts()).resolves.toEqual(sampleProducts);
    expect(fetchMock).toHaveBeenCalledWith(PRODUCTS_URL, { signal: undefined });
  });

  it('throws on a bad HTTP status', async () => {
    mockFetch({ ok: false, status: 500 });
    await expect(fetchProducts()).rejects.toThrow('Request failed (500)');
  });

  it('throws when the response has the wrong shape', async () => {
    mockFetch({ ok: true, json: () => Promise.resolve([{ id: 'x' }]) });
    await expect(fetchProducts()).rejects.toThrow('Unexpected products response');
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacter, fetchCharacters } from './characters.ts';

function respond(status: number, body: unknown = {}) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchCharacters', () => {
  it('sends page and name to the API', async () => {
    const spy = respond(200, { info: { count: 1, pages: 1 }, results: [] });
    await fetchCharacters(2, 'rick');
    expect(String(spy.mock.calls[0]?.[0])).toBe(
      'https://rickandmortyapi.com/api/character?page=2&name=rick',
    );
  });

  it('omits name when there is no search', async () => {
    const spy = respond(200, { info: { count: 0, pages: 0 }, results: [] });
    await fetchCharacters(1, undefined);
    expect(String(spy.mock.calls[0]?.[0])).toBe('https://rickandmortyapi.com/api/character?page=1');
  });

  it('treats 404 as an empty result', async () => {
    respond(404);
    await expect(fetchCharacters(1, 'nobody')).resolves.toEqual({
      info: { count: 0, pages: 0 },
      results: [],
    });
  });

  it('throws on other errors', async () => {
    respond(500);
    await expect(fetchCharacters(1, undefined)).rejects.toThrow('500');
  });
});

describe('fetchCharacter', () => {
  it('returns the character', async () => {
    respond(200, { id: 7 });
    await expect(fetchCharacter('7')).resolves.toEqual({ id: 7 });
  });

  it('throws a friendly error on 404', async () => {
    respond(404);
    await expect(fetchCharacter('999')).rejects.toThrow('Character not found');
  });

  it('throws on other errors', async () => {
    respond(500);
    await expect(fetchCharacter('1')).rejects.toThrow('500');
  });
});

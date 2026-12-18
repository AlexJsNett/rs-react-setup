import { render } from '@testing-library/react';
import { createMemoryHistory } from '@tanstack/react-router';
import { vi } from 'vitest';
import type { Character } from './api/characters.ts';
import { App } from './App.tsx';
import { createAppRouter } from './router.tsx';

export function makeCharacter(id: number, name = `Character ${id}`): Character {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    image: `https://example.test/${id}.png`,
    origin: { name: 'Earth' },
    location: { name: 'Citadel' },
    episode: [],
  };
}

interface MockApiOptions {
  pages?: number;
  delayDetails?: Promise<void>;
  delayList?: Promise<void>;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Replaces global fetch with an in-memory Rick & Morty API. Returns the spy. */
export function mockApi({ pages = 3, delayDetails, delayList }: MockApiOptions = {}) {
  const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const detailMatch = /\/character\/(\d+)$/u.exec(url.pathname);
    if (detailMatch?.[1]) {
      await delayDetails;
      const id = Number(detailMatch[1]);
      return id > 100 ? json({ error: 'Character not found' }, 404) : json(makeCharacter(id));
    }

    await delayList;
    const name = url.searchParams.get('name');
    if (name === 'nobody') {
      return json({ error: 'There is nothing here' }, 404);
    }
    if (name === 'broken') {
      return json({}, 500);
    }
    const page = Number(url.searchParams.get('page') ?? '1');
    const results = [1, 2].map((n) =>
      makeCharacter((page - 1) * 2 + n, name ? `${name} ${n}` : undefined),
    );
    return json({ info: { count: pages * 2, pages }, results });
  });
  return spy;
}

export function renderApp(initialPath: string) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [initialPath] }));
  render(<App router={router} />);
  return router;
}

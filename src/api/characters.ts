const API_URL = 'https://rickandmortyapi.com/api';

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  image: string;
  origin: { name: string };
  location: { name: string };
  episode: string[];
}

export interface CharactersPage {
  info: { count: number; pages: number };
  results: Character[];
}

const EMPTY_PAGE: CharactersPage = { info: { count: 0, pages: 0 }, results: [] };

export async function fetchCharacters(
  page: number,
  search: string | undefined,
  signal?: AbortSignal,
): Promise<CharactersPage> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) {
    params.set('name', search);
  }
  const response = await fetch(`${API_URL}/character?${params.toString()}`, { signal });
  // The API answers 404 when nothing matches the search (or the page is out of range).
  if (response.status === 404) {
    return EMPTY_PAGE;
  }
  if (!response.ok) {
    throw new Error(`Failed to load characters (${response.status})`);
  }
  return (await response.json()) as CharactersPage;
}

export async function fetchCharacter(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_URL}/character/${encodeURIComponent(id)}`, { signal });
  if (response.status === 404) {
    throw new Error('Character not found');
  }
  if (!response.ok) {
    throw new Error(`Failed to load character (${response.status})`);
  }
  return (await response.json()) as Character;
}

import { Link, Outlet, getRouteApi } from '@tanstack/react-router';
import { fetchCharacters } from '../api/characters.ts';
import { useRequest } from '../hooks/useRequest.ts';
import { Pagination } from './Pagination.tsx';
import { SearchForm } from './SearchForm.tsx';

const catalogRoute = getRouteApi('/catalog');

export function CatalogPage() {
  const { page, search } = catalogRoute.useSearch();
  const state = useRequest(`${page}|${search ?? ''}`, (signal) =>
    fetchCharacters(page, search, signal),
  );

  return (
    <div className="catalog">
      <section className="catalog-list" aria-label="Characters">
        <SearchForm search={search} />
        {state.status === 'loading' && <output>Loading characters…</output>}
        {state.status === 'error' && <p role="alert">{state.message}</p>}
        {state.status === 'success' &&
          (state.data.results.length === 0 ? (
            <p>No characters found.</p>
          ) : (
            <>
              <ul className="character-list">
                {state.data.results.map((character) => (
                  <li key={character.id}>
                    <Link
                      from="/"
                      to="/details/$id"
                      params={{ id: String(character.id) }}
                      search={{ page, search }}
                    >
                      <img src={character.image} alt="" width={48} height={48} />
                      <span>{character.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Pagination page={page} pages={state.data.info.pages} search={search} />
            </>
          ))}
      </section>
      <section className="catalog-details" aria-label="Details">
        <Outlet />
      </section>
    </div>
  );
}

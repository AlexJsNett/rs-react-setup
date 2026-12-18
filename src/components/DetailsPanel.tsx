import { Link, getRouteApi } from '@tanstack/react-router';
import { fetchCharacter } from '../api/characters.ts';
import { useRequest } from '../hooks/useRequest.ts';

const detailsRoute = getRouteApi('/catalog/details/$id');

export function DetailsPanel() {
  const { id } = detailsRoute.useParams();
  const state = useRequest(id, (signal) => fetchCharacter(id, signal));

  return (
    <article className="details">
      <Link from="/details/$id" to="/" search aria-label="Close details">
        Close
      </Link>
      {state.status === 'loading' && <output>Loading details…</output>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'success' && (
        <>
          <h2>{state.data.name}</h2>
          <img src={state.data.image} alt={state.data.name} width={200} height={200} />
          <dl>
            <dt>Status</dt>
            <dd>{state.data.status}</dd>
            <dt>Species</dt>
            <dd>{state.data.species}</dd>
            <dt>Gender</dt>
            <dd>{state.data.gender}</dd>
            <dt>Origin</dt>
            <dd>{state.data.origin.name}</dd>
            <dt>Location</dt>
            <dd>{state.data.location.name}</dd>
          </dl>
        </>
      )}
    </article>
  );
}

# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Router: TanStack Router

- **Options considered:** React Router (data / declarative mode) vs TanStack Router. Criteria: API for nested layouts, params and search params; data-loading model; learning cost; fit with later state/query choices.
- **Decision & justification:** TanStack Router (code-based routes). Student: already wrote projects with React Router, wants to learn a different router.
- **Consequences:** typed routes, `validateSearch` for query params, `getRouteApi` for typed hooks inside components.

## 2026-12-18 — URL schema

- **Options considered:** `?page=2&search=rick` + `/details/:id` vs `/:page/:id`.
- **Decision & justification:** `page` and `search` are query params, selected item is a path param (`/details/:id`). Student: page and search describe the list state, the selected item has its own URL, so a link to an item can be shared and Back returns to the previous list state.
- **Consequences:** `?page=N` is always present (a redirect adds `?page=1`); an invalid `page` falls back to 1; a new search resets `page` to 1 and closes the details.

## 2026-12-18 — Route tree and master-detail

- **Decision:** root route (`Layout` + `Outlet`, `notFoundComponent` for 404) → pathless layout route `catalog` (list, search, pagination, `Outlet`) → children `index` (`/`) and `details/$id`. `/about` is a sibling under the root.
- **Why:** a route with `path: '/'` is an index route and cannot have children, so `/details/$id` never matched. A pathless layout keeps the list mounted while the selected item changes, and details render beside the list through `Outlet`.
- **Search params:** `validateSearch` lives on the `catalog` layout, so `page` and `search` are typed and inherited by the child routes.

## 2026-12-18 — Data fetching

- **Decision:** native `fetch` in `src/api/characters.ts` plus a small `useRequest(key, load)` hook; no query library.
- **Why:** the task focuses on routing, and the library choice belongs to a later task. The hook aborts the previous request with `AbortController` when the key changes, so a slow old response cannot overwrite a newer one. The state is derived from the key (`loading` while the stored result belongs to another key), which avoids setting state synchronously in an effect.
- **API quirk:** Rick & Morty returns 404 for "no results" / page out of range; `fetchCharacters` maps it to an empty page, `fetchCharacter` maps it to "Character not found".

## 2026-12-18 — Navigation

- Links (`Link`) for nav, list items and the Close control; `useNavigate` for pagination buttons and the search form (programmatic). No `window.location` usage.
- Pagination uses `to: '.'` so an open detail stays open when the page changes; search navigates to `/` so a new search closes the details.

## 2026-12-18 — Testing strategy

- **Unit (Vitest + RTL):** `src/routing.test.tsx` renders the real router with a memory history and a mocked `fetch` (`src/test-utils.tsx`). Covers default `?page=1`, pagination and URL sync, search reset to page 1, details open/close/loading/error, About, 404. `src/api/characters.test.ts` covers the API client. Result: 26 tests, ~99% statements (threshold 80%).
- **E2E (Playwright):** `e2e/catalog.spec.ts`, 11 tests on the built app (`pnpm build && pnpm preview`). Journeys: paginate, back button, reload on a shared link, open/close details, direct link to details, search, empty search, About, 404.
- **Structure:** a page-object helper (`e2e/catalog-page.ts`) keeps selectors in one place; tests use roles and visible text only. The API is stubbed with `page.route`, so E2E is offline and not flaky.

## 2026-12-18 — Deployment

- SPA fallback to `index.html` for direct visits and reloads: `public/_redirects` (Netlify), `netlify.toml`, `vercel.json`. `vite preview` already falls back, so E2E and localhost 404 work.
- **TODO:** deploy and add the live link to the PR description.

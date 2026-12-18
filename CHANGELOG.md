# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Router choice

- **Did:** nothing implemented yet. Created branch `routing_AlexJsNett` from upstream `routing`.
- **Options considered:** React Router vs TanStack Router. Criteria: API for nested layouts, params, search params; data-loading model; learning cost; pairing with later state/query choices. Reading: `docs/router.md`, TanStack docs.
- **Decision & justification:** TanStack Router. Student: already used React Router before, wants to try something new.
- **Concepts explained:** none yet.
- **TODO:** plan components and route tree.

## 2026-12-18 — URL schema

- **Did:** nothing implemented yet.
- **Options considered:** `?page=2&search=rick` + `/details/:id` vs `/:page/:id`. Criteria: shareable/bookmarkable links, back/forward behavior, visible state always matching the URL. Reading: `docs/router.md`.
- **Decision & justification:** `?page&search` query params + `/details/:id` path. Student: page/search are page-state params; selected item has its own URL, so a link to a specific item can be shared and Back returns to the previous list state.
- **Concepts explained:** `Outlet` = slot in a parent layout where the current child route renders (student's own wording, correct). Coach note: detail route renders beside the list inside the same list page, not as a separate full page; student's answer named React Router while the chosen router is TanStack Router (same `Outlet` idea there).
- **TODO:** plan components, fetch layer, route tree.

## 2026-12-18 — Implementation (AI-built at student's explicit request)

- **Did:** the AI implemented the whole task in one go because the student asked twice to "do what the task says" instead of being coached. Added: TanStack Router (code-based) with root layout + `Outlet`, pathless `catalog` layout route with `index` and `details/$id` children (list stays mounted, details render beside it), `validateSearch` for `page`/`search` and a redirect so `?page=1` is always in the URL, `/about`, root `notFoundComponent` (404), `fetch` + `AbortController` hook (`useRequest`), pagination/search via `useNavigate`, `Link` for items/close/nav, Vitest + RTL tests with mocked fetch (26 tests, ~99% statements), Playwright E2E (11 tests, API stubbed with `page.route`, page-object helper), SPA fallback file `public/_redirects`.
- **Options considered:** not presented by the coach for these steps (only the router and URL-schema decisions above were made by the student). Unit vs E2E split and E2E structure (page-object helper) were chosen by the AI.
- **Decision & justification:** Declined by student — asked the AI to build everything; justification for testing strategy, E2E scope/structure, data fetching approach (custom hook, no query library) and pathless-layout route design is still owed by the student.
- **Concepts explained:** a route with `path: '/'` is an index route and cannot have children; a pathless layout route (`id`) can wrap `index` + `details/$id` so the list persists.
- **TODO:** student reads and can explain every file; justify the open decisions above; deploy (Netlify/Vercel/GH Pages) and add the live link to the PR; push `routing` to `origin` and open PR into `routing`.

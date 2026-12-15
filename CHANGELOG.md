# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — Session 1: implementation

**What was done.** The whole app was implemented in one session with an AI assistant writing the code
at the student's explicit request (the coaching flow of "decision first, then implement" was skipped).
Structure: `api/weather.ts` (Open-Meteo geocoding + current weather), `state/savedLocationsReducer.ts`
(pure reducer), `hooks/useLocalStorage.ts`, `hooks/useSavedLocations.ts`, `hooks/useWeatherSearch.ts`,
components (`SearchBar`, `WeatherCard`, `SavedLocations`, `SavedLocationItem`, `ErrorBoundary`,
`ErrorTrigger`), Vitest + RTL tests, GitHub Pages workflow.

### Decisions (student to confirm in their own words before submitting)

Options the implementation was built on — each must be confirmed or changed by the student, with their own
justification. Entries below are **not** a record of student reasoning.

1. **`useState` vs `useReducer` for saved locations.** Implemented: a **pure reducer function**
   (`savedLocationsReducer`) applied through the `useLocalStorage` setter (`setLocations(prev =>
reducer(prev, action))`), not `useReducer`.
   - Pro: one source of truth that is also persisted; reducer stays pure and unit-tested.
   - Con: not literally `useReducer`; `useReducer` + a persistence effect is the alternative.
   - Student decision + why: **TODO**

2. **Custom hook vs inline.** Hooks extracted: `useLocalStorage` (generic, reusable, required),
   `useSavedLocations` (glues storage + reducer), `useWeatherSearch` (search fetch lifecycle in
   `useEffect`). Per-item refetch stays inline in `SavedLocationItem` because it is tied to one item's status.
   - Student decision + why: **TODO**

3. **Test strategy.** Behavior via the UI (type, click, see text/alerts) for components and `App`; pure
   unit tests for reducer, hook and API wrapper; `fetch` is stubbed, no real network. Implementation details
   (internal state, hook call order) are not asserted.
   - Student decision + why: **TODO**

### Other choices worth knowing

- Temperatures are fetched in °C (matches the fixed `tempC` field) and converted for display by the
  location's `units`.
- Refetch = dispatch `fetchStart` (status -> `loading`); an effect in `SavedLocationItem` performs the fetch
  and aborts on cleanup, so no stale updates or duplicate requests.
- Search loading state is derived from "current request has no outcome yet" instead of calling
  `setState` synchronously inside the effect.

### Concepts to understand before review (not yet explained by the student)

`AbortController` cleanup in `useEffect`; why the reducer must be pure; why error boundaries are class
components; how `useLocalStorage` validates stored data.

> **2026-12-09 — Note:** student asked the assistant to do everything (implementation, decision log, repo, PR). Implementation was already done in one pass before coaching resumed; a further lint-refactor was started, found half-applied, and reverted. Coaching continues from here: remaining work (lint warnings, decision log entries) is the student's to decide.

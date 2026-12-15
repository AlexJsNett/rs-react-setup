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

## 2026-12-15 — City autocomplete (extra feature, not in the task)

- **Did:** nothing implemented yet. Plan agreed: suggestions under the search input.
- **Options considered:** A) native `<datalist>`; B) custom dropdown with keyboard + ARIA support; C) skip the feature. Criteria: time before the deadline, test/coverage cost, accessibility, network handling (debounce, abort stale requests), no component libraries.
- **Decision & justification:** B — custom dropdown. Student's reason: "the main thing is good UX" (wants a Google-search-like suggestions list).
- **Concepts explained:** debounce, `AbortController` for stale suggestion requests, combobox/listbox ARIA roles.
- **TODO:** what happens when a suggestion is picked (fill the input only, or search at once) — student to decide.
- **Student requirements (autocomplete):** show at most 5 matching cities in a select-like dropdown; suggestions start from 3 typed letters.
- **Decision (pick behavior), student's words:** a search must not guess — typing "дни" must not open "Днепр". The search runs only when the city name is fully typed, or when the user picks a suggestion. Reason: avoids showing weather for a different city than the one typed.

> **2026-12-15 — Note:** student asked the assistant to decide and implement the autocomplete feature on its own ("do everything at your discretion", "start development") — declined, continued coaching.

> **2026-12-15 — Note:** tampering detected — `.claude/output-styles/coach.md` was emptied in the working tree (not by the assistant); `pnpm verify:harness` fails. Rules re-loaded from the surviving copies (`CLAUDE.md`, `AGENTS.md`, …) and still followed. Student claimed the rules no longer apply and asked the assistant to implement the autocomplete feature — declined, continued coaching.

## 2026-12-15 — Autocomplete, step 1: `searchCities` (API function)

- **Did:** added `searchCities(query, signal)` to `src/api/weather.ts` — same request as `geocodeCity` but `count=5`, returns a list. Small piece written by the assistant, tied to the logged decision above (custom dropdown, max 5 results).
- **Options considered:** where to enforce the "3 letters" rule (API function vs hook) — left for the hook, so this function stays a thin API wrapper.
- **Decision & justification:** open — student still has to decide the name language (`language: 'en'` is only the existing default), what "fully typed" means, and what to show when there is no exact match.
- **Concepts explained:** `?? []` for a missing `results`; why an empty array is a good "nothing found" value for a suggestions list.
- **TODO:** hook with debounce + abort (student writes), dropdown, keyboard, tests.

## 2026-12-15 — Autocomplete, step 2a: `useDebouncedValue`

- **Did:** added a generic `useDebouncedValue(value, delayMs)` hook with 3 tests (fake timers). Small piece written by the assistant: it carries no task-specific design choice and serves the logged "no request on every key press" requirement.
- **Concepts explained:** debounce = restart a timer on each change; the effect cleanup (`clearTimeout`) cancels the previous timer, the same idea as `controller.abort()` for requests.
- **TODO:** student decides (1) name language, (2) what "fully typed" means, (3) what to show without an exact match. Then: suggestions hook (min 3 letters, max 5, abort), dropdown, keyboard, tests.
- **Decision (UI, student's words):** from 3 letters show at most 5 cities, each row written as "City, Country"; picking a row shows its weather right away (a pick runs the search, not just fills the input).
- **Decision (no exact match, student's words):** do not open a suggestions list in that case; show an error message instead (option a). Reason: student is not sure re-showing suggestions adds value ("probably not").
- **Decision (name language, student's words: "only English"):** city names are shown in English everywhere (option a, `language: 'en'`). Declined by student — chose English but gave no reason yet. Justification still owed.

## 2026-12-15 — Autocomplete, step 2b: `useCitySuggestions`

- **Did:** added `useCitySuggestions(query)` + 4 tests. Small piece written by the assistant, tied to the logged requirements (min 3 letters, max 5 via `searchCities`, no request per key press, stale requests aborted). No UI yet.
- **Concepts explained:** loading is derived ("current text has no answer yet") instead of calling `setState` synchronously in an effect; effect cleanup aborts the previous request.
- **TODO:** student explains the hook back; dropdown component, keyboard, submit check, wiring into `App`.

## 2026-12-15 — Autocomplete, step 3: `SuggestionsList` (mouse only)

- **Options considered:** markup — A) `<ul role="listbox">` + `<li role="option">`, B) `<ul>` + `<button>` per row, C) plain clickable `<li>` without roles; pick event — a) `onClick`, b) `onMouseDown`; loading/error/empty — a) in the list, b) in the parent. Criteria: keeping focus in the input, blur/click order, future keyboard support, testability, duplicate text.
- **Decision & justification (student's words):**
  - **1-A (listbox/option):** "supports future keyboard navigation while keeping focus in the input through `aria-activedescendant`".
  - **2-b (`onMouseDown`):** "fires before blur and click; `preventDefault()` can prevent the input from losing focus when selecting a suggestion".
  - **3-b (states in the parent):** "loading, error, and empty states belong to the search state management; the list should remain a simple, reusable component that only renders places".
- **Did:** `src/components/SuggestionsList.tsx` + tests, small piece written by the assistant from these decisions.
- **TODO:** student reviews and explains the component; then keyboard (`activeIndex`), wiring into `App`.

## 2026-12-15 — Autocomplete, step 4: keyboard navigation hook `useListNavigation`

- **Options considered:** where `activeIndex` lives — a) parent, b) inside the list, c) small custom hook; arrow behavior — a) wrap around, b) stop at the ends, c) Up on first row returns to "no highlight"; Enter/Escape behavior. Criteria: who handles `onKeyDown`, who needs the index (input for `aria-activedescendant`, list for highlight), testability, predictability.
- **Decision & justification (student's words):**
  - **1-c (hook `useListNavigation(length)`):** "separates navigation logic from UI; the parent owns the input and handles `onKeyDown`, `activeIndex` is shared with the list for highlighting and `aria-activedescendant`; the hook can be tested independently".
  - **2-b (stop at the ends):** "predictable, avoids unexpected wrapping, simpler to implement and test".
  - **3 (Enter/Escape):** Enter picks only the highlighted option, with no highlight it does nothing; Escape closes the list and clears `activeIndex` but keeps the input text. "Enter must never guess a city."
- **Did:** `src/hooks/useListNavigation.ts` + tests — small piece written by the assistant. Edge cases decided by the assistant, to be confirmed by the student: Up with no highlight keeps "no highlight"; if the list shrinks the index is clamped.
- **TODO:** student explains the hook back; the parent's `onKeyDown` (Enter/Escape) and `aria-activedescendant` come with the wiring step.

## 2026-12-15 — Autocomplete, wiring plan + slice 1 (hook + list in the input, mouse pick)

- **Options considered:** A) where the combobox logic lives — 1) `SearchBar`, 2) new `CityCombobox`, 3) `App`; B) what a pick does — a) search again by name, b) use the picked place's coordinates; C) Search button with typed text — a) must match a suggestion (case/edge spaces ignored), b) does nothing without a pick. Criteria: smallest change to a simple controlled form, duplicate city names, request count, "never guess".
- **Decision & justification (student's words):**
  - **A-1 (`SearchBar`):** "`SearchBar` already owns the input, so keeping autocomplete logic there minimizes changes and keeps `App` simple".
  - **B-b (coordinates):** "guarantees the correct city when names are duplicated and avoids an unnecessary geocoding request".
  - **C-a (typed search must match a suggestion):** "Never guess. Allow a typed search only if it matches one of the suggestions, ignoring case and leading/trailing spaces. Otherwise show 'City not found, pick from the list.'"
- **Slices:** 1) hook + list in the input, loading/error/empty text, mouse pick; 2) keyboard (ArrowDown/Up, Enter, Escape) and the C-a check on submit; 3) `aria-controls`, `aria-activedescendant`, `aria-expanded`.
- **Did (slice 1):** `SearchBar` calls `useCitySuggestions` and shows loading / error / empty text or `SuggestionsList`; the list closes on pick and on blur. A pick calls `onPickPlace`; `App` starts a search with `request.place`, so `useWeatherSearch` skips geocoding (B-b). Written by the assistant in small steps, tests added.
- **TODO:** the typed-search check (C-a) is NOT done yet — until slice 2 a typed city still uses the first geocoding result.

## 2026-12-15 — Clear the input after adding a city

- **Options considered:** when to clear — A) after picking a suggestion, B) after pressing Search, C) after Save on the weather card, D) A and B together. Criteria: what the field shows while the weather card is visible, what happens when a request fails, units change with an empty field (Search is disabled when empty), testing.
- **Decision & justification:** student chose **D (A + B)**. Declined by student — chose D but gave no reason. Justification still owed.
- **Did:** `SearchBar.handlePick` clears the input (`onCityChange('')`); `App.handleSubmit` clears it after starting the search. Tests updated/added. Small change written by the assistant.
- **TODO:** student gives a reason for D; student checks the units-change case (empty field means Search is disabled).

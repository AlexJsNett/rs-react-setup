# Decision log — Mini-shop (Task 3)

## 2026-12-24 — Setup + state library

- **Did:** local clone of the template branch `state-management`, working branch `state-management_AlexJsNett`, `pnpm install`. Folder `react-mini-shop`, separate from Task 1. Nothing pushed yet.
- **Options considered:** Redux Toolkit or Zustand, presented neutrally. Reminder given: the choice pairs with the query library in Task 4 (Redux → RTK Query, Zustand → TanStack Query). Criteria/reading: `docs/state-management.md`.
- **Decision & justification:** student chose **Zustand**. Declined by student — chose Zustand but gave no reason. Justification still owed.
- **Concepts explained:** nothing yet.
- **TODO:** student gives a one-line reason for Zustand; decide how to load products (async question below); store shape; Context vs store; E2E scope.

## 2026-12-24 — Store shape

- **Deadline:** 2026-12-29 01:58.
- **Options considered:** Part 1 — A) one store with two slices, B) two separate stores, C) cart-only store. Part 2 — X) array of `{ productId, quantity }`, Y) object `Record<id, quantity>`, Z) full product copy per cart item. Criteria: partial updates (who re-renders), add/remove/change quantity without mutation, totals as selectors or stored, what goes to `localStorage`, testing without UI. Reading: `docs/state-management.md`.
- **Decision & justification:** student chose **1-B (two separate stores)** and **2-X (array of `{ productId, quantity }`)**. Declined by student — chose but gave no reason. Justification still owed.
- **Did:** `src/store/cartStore.ts` — small piece by the assistant: `items`, `addItem`, `removeItem`, `setQuantity`, immutable updates. Assumptions to confirm by the student: adding an existing product adds 1 to its quantity; `setQuantity` with 0 or less removes the item; `setQuantity` for a product not in the cart does nothing. Tests in `src/store/cartStore.test.ts`.
- **TODO:** student explains the store back and confirms the assumptions; products store depends on the async decision (still open); totals selector; `localStorage` persistence; Context for theme.

## 2026-12-24 — How to load products (async)

- **Options considered:** A) local `products.json`, B) `fetch` in a hook, C) `fetch` inside a Zustand action, D) TanStack Query now. Internet notes were read (TanStack docs, Zustand discussion, Playwright mocking docs, FakeStore has no published uptime/limits). Criteria the student named: async practice, E2E reliability, reading volume.
- **Decision & justification (student's words):** **C** — "let it be C as a pet project to practice."
- **Did:** `src/types.ts` (`Product`), `src/api/products.ts` (`fetchProducts` with response check), `src/store/productsStore.ts` (`status`, `products`, `error`, `loadProducts`), with tests. Written by the assistant in a small piece. Assumptions to confirm by the student: `loadProducts` does nothing if already loading or loaded; errors become a short message in the store; no `AbortController` for now (the request is not tied to a component).
- **Concepts explained:** async action inside a Zustand store; why the E2E tests will need a mocked FakeStore (`page.route`) for stable runs.
- **TODO:** student explains the store back; the note that C means rewriting this in Task 4 (Query) is accepted; E2E mock approach; UI list of products.

## 2026-12-24 — Student answers (review of stores)

- **Zustand justification (student's words):** "Redux is better for big enterprise projects; for small ones Zustand is enough." This closes the "justification owed" for Zustand.
- **Two stores:** student first said "they are not related, products are products and the cart is the cart", then wondered if one store would be better because a cart item needs its product by id. The decision is open for re-check (see TODO).
- **Review answers:** the new array reference triggers the render (correct); a second `loadProducts()` while loading — student thought it loads again (to be corrected: it returns early); questions 3 and 7 were not understood and were re-explained; question 8: "not sure it is worth rewriting anything".
- **TODO:** student re-confirms or changes decision 1-B (two stores) after the question about totals; student answers again questions 3, 4, 7.

## 2026-12-24 — Quantity below 1

- **Options considered:** quantity 0 a) removes the item, b) keeps a "0 pcs" row, c) is not allowed. The student first said "it disappears", then changed their mind.
- **Decision & justification (student's words):** quantity cannot go below 1; an item is removed only with a delete button (a cross in the corner of the product card). "Only then delete, you can't make it less than one."
- **Did:** `setQuantity` ignores a value below 1 (the item stays as it was); tests updated. Assumption by the assistant: ignore instead of clamping to 1 — to be confirmed. The delete button comes with the cart UI.
- **TODO:** student confirms "ignore" vs "set to 1"; cart UI with minus button disabled at 1 and a delete button.

## 2026-12-24 — Store shape re-check: one store, two slices

- **Options considered:** A) one store with two slices, B) two separate stores (earlier choice). Question that reopened it: where does the cart total get the product price from.
- **Decision & justification (student's words):** **A** — "I think one store with two slices is the best; what is the point of separate stores if products are one entity?" Note from the assistant: the cart and products stay two separate slices; the stronger reason for one store is that the cart needs product prices for totals.
- **Did:** `cartSlice.ts` and `productsSlice.ts` (slices via `StateCreator`), `shopStore.ts` combines them into `useShopStore`; tests moved to the new store. No behavior change. Selectors are still how components subscribe, so partial updates stay.
- **TODO:** student explains in their own words why selectors matter with one store; totals selector next; cart UI.

## 2026-12-24 — Cart when product data is not available

- **Options considered:** 1) total counts only known products, 2) "total unavailable" (+ retry) until products load, 3) store a price snapshot in each cart item, 4) hide the cart until products load. Criteria: honesty of the shown total, price changes after adding, what `localStorage` keeps, code and test size, can the user keep using the site.
- **Decision & justification (student's words):** show the cart rows, but do not show the numbers that depend on the API; show a loading state for them. "Quantity can also change, so loading on them." The student also asked what to do if products always fail (error).
- **Assistant's clarification (to be confirmed by student):** quantity comes from the cart (the user's own data), so it can always be shown; the values that depend on products are title, image, price and total. Leaning of the decision = option 2 for prices and totals; the error case (products always fail) still needs its own answer: show a message and a retry button instead of loading forever.
- **TODO:** student confirms the wording and answers the error case; then the totals selector (A/B/C) and the cart UI.

## 2026-12-24 — Error state of the cart prices

- **Options considered:** a) Retry button only, b) text "reload the page" only, c) Retry button plus a hint to reload if it keeps failing. Criteria: what stays on screen, risk of endless clicking, cart survives a reload only after `localStorage` persistence exists, code size.
- **Decision & justification:** student chose **c** ("this option", read by the assistant as c). Reason from the student's earlier words: "a Retry button, but maybe the user should reload the page, there could be some failure."
- **TODO:** cart UI shows three states for prices and totals (loading, success, error); persistence in `localStorage` must exist before the reload hint is safe; student still has to pick how totals are computed (A selector, B in component, C stored in state).

## 2026-12-24 — How the cart total is computed

- **Options considered:** A) pure selector function, B) calculation inside the cart component, C) `total` and `count` stored in state. Criteria: one source of truth, product not found yet, testing without UI, the total is needed in two places (cart page and flyout). The assistant walked through B and C step by step as facts (C needs prices inside `addItem` and a recalculation when products arrive).
- **Decision & justification:** student chose **A** (answered "the third option is the best"). Declined by student — chose A but gave no reason. Justification still owed.
- **Did:** `src/store/selectors.ts` — `selectCartCount(state)` and `selectCartTotal(state)` + tests. Assumptions by the assistant, to confirm: the total is `null` when any cart item has no product yet (the UI shows loading or error for `null`); the total is rounded to cents; the count never needs products.
- **TODO:** student gives a one-line reason for A; cart UI (three states: loading, success, error; Retry button + reload hint); `localStorage` persistence.

## 2026-12-24 — Review answer: why selectors, not stored totals

- **Justification for A (student's words):** "It stores nothing in state because the price can change in products; if the price changes, it must be recalculated." This closes the "justification owed" for A.
- **Correction by the assistant:** while products are loading, `selectCartTotal` returns `null` (not a number); the UI shows loading for `null`. The student understood the recalculation idea but described the result of loading incorrectly.

## 2026-12-24 — Product list: who loads the products

- **Options considered:** A) `ProductList` calls `loadProducts()` in `useEffect`, B) the parent (`App`) loads and the list only shows, C) custom hook `useProducts()` that loads and returns the state. Criteria: StrictMode double effect, who owns "when to load", testing, reuse, three states (loading, error with Retry, success). Reading: `docs/hooks.md`.
- **Decision & justification (student's words):** **C** — "because the hook is reused."
- **Did:** `src/hooks/useProducts.ts` + tests: loads on mount, one request in StrictMode (the store's status check), error + retry. Small piece by the assistant.
- **TODO:** student explains why StrictMode still sends one request; `ProductList` component (three states, Add to cart); cart UI.

## 2026-12-24 — Product list and card

- **Options considered:** a) `ProductCard` per product + `ProductList` that renders the cards, b) one component with the list and all buttons, c) other. Criteria: partial updates (who subscribes to `items`), three states, where the button lives.
- **Decision & justification (student's words):** **a** — "because the button is in the card."
- **Did:** `ProductCard.tsx` (title, price, Add to cart; subscribes only to the `addItem` action), `ProductList.tsx` (loading, error with Retry + reload hint, success), tests; `App` now renders the list. Neither component reads `items`, so adding to the cart re-renders nobody in the list. No CSS yet.
- **TODO:** student answers the two earlier questions (StrictMode one request; why no `AbortController`); cart UI with the three price states; `localStorage` persistence; theme Context; E2E; styles; deploy; PR.

## 2026-12-24 — Cart UI: flyout and cart page

- **Options considered:** A) cart on the same page, B) flyout only, C) flyout plus a cart page. Criteria: Feature 4 ("sticky flyout, persists across navigation"), where quantity and delete live, three price states, number of components and tests.
- **Decision & justification:** student chose **C** (flyout and cart page). Declined by student — chose C but gave no reason. Justification still owed.
- **Consequence noted by the assistant:** a cart page and "persists across navigation" mean the app needs routes, so a router decision comes next (Task 2 branch exists in the student's repo; the course doc `docs/router.md` is available).
- **TODO:** router decision (library, mode, URL schema, how it works on GitHub Pages); then the flyout, the cart page, `localStorage`.

## 2026-12-24 — Router

- **Options considered:** 1) React Router declarative, 2) React Router data mode, 3) TanStack Router, 4) no router (panel state). Criteria: stack used in Task 2, a `/cart` URL for E2E, GitHub Pages fallback, reading and code size, flyout outside the switched pages. Reading: `docs/router.md`.
- **Decision & justification:** student chose **3 (TanStack Router)**. Declined by student — chose but gave no reason. Justification still owed.
- **Did:** installed `@tanstack/react-router`. No routes written yet.
- **TODO:** route definition style (code-based or file-based with the Vite plugin), history type for GitHub Pages (browser history with a fallback, or hash history), URL schema, then the layout with the flyout and the cart page.

## 2026-12-24 — Routes style and history

- **Options considered:** routes a) code-based, b) file-based with the Vite plugin; history x) browser history (needs a fallback on GitHub Pages), y) hash history. Criteria: size of new things, explicit versus generated, testing, GitHub Pages, preview/E2E.
- **Decision & justification (student's words):** **a and y** — "because it is simpler."
- **Did:** `src/router.tsx` — root layout (header, nav with links, `Outlet`), route `/` (product list), route `/cart` (placeholder heading), `createAppRouter(history)` so tests can pass a memory history; `App` renders `RouterProvider`. Tests in `src/router.test.tsx`.
- **TODO:** student gives a more specific reason (what exactly is simpler); the flyout in the layout; the real cart page; `localStorage`; theme Context.

## 2026-12-24 — Cart flyout

- **Options considered:** a) only count and total with a link to the cart page, b) count, total and a mini list with buttons, c) other. Criteria: what Feature 4 asks, the three price states (total can be `null`), amount of code and tests, partial updates.
- **Decision & justification (student's words):** **a** — "because the task requires only the count and the total."
- **Did:** `CartFlyout.tsx` in the root layout (outside the switched pages), uses `useProducts()` so products load even when the page is opened at `/cart`, and the two selectors; total shows `Loading…` while `null`, `unavailable` when products failed; sticky CSS in `src/styles.css`; tests (5). Assistant's assumption: the Retry button + reload hint live on the cart page, not in the flyout.
- **TODO:** student answers the two router questions (why the flyout sits in the layout; why `items` survive the page change); real cart page (rows, quantity +/−, delete, price states, Retry); `localStorage`; theme Context.

## 2026-12-24 — Cart page and rows

- **Options considered:** a) `CartPage` + a `CartRow` component per item, b) everything in one `CartPage`. Criteria: partial updates (does a change in one row re-render the others), where the title and price come from, "product not found" state, number of tests.
- **Decision & justification (student's words):** **a** — "because a row is a separate component."
- **Did:** `CartRow.tsx` (subscribes only to its own item and product; minus disabled at 1; plus; delete), `CartPage.tsx` (rows from a shallow-compared list of ids, total, error block with Retry and the reload hint), `formatPriceLabel` helper shared with the flyout, route `/cart` uses `CartPage`; tests. Quantity is always shown; price shows `Loading…` or `unavailable` (the student's decisions).
- **TODO:** student answers the two router questions; `localStorage` persistence; theme Context; E2E; styles; README rationale; deploy; PR.

## 2026-12-24 — Cart persistence (`localStorage`)

- **Options considered:** a) Zustand `persist` middleware, b) own `subscribe` + read/write code, c) a `useLocalStorage`-style hook. Criteria: what is saved (only `items`), broken data in storage, testing, new reading. Reading: Zustand docs about `persist`.
- **Decision & justification:** student chose **a** (Zustand `persist` middleware). Declined by student — chose a but gave no reason. Justification still owed.
- **Did:** `shopStore.ts` wraps the store with `persist` (`partialize` saves only `items`, `merge` ignores bad data), `persistedCart.ts` (storage key `mini-shop:cart` and the shape check), slice types updated for the middleware; tests: saved data has no products or status, restore after reload, wrong shape and invalid JSON are ignored. Written by the assistant.
- **TODO:** student explains why only `items` are saved and why `merge` checks the shape; theme Context; E2E; styles; README rationale (Context vs store); deploy; PR (target: branch `state-management`, deadline 2026-12-29 01:58).

## 2026-12-24 — Theme through Context

- **Options considered:** what the Context holds — a) only `theme` and `toggleTheme`, b) plus saving the choice, c) plus the system theme. Criteria: the task asks for Context API, a switch at the top and the whole app themed; how many components read the theme and how often it changes.
- **Decision & justification (student's words):** **a** — "because only the theme and the toggle."
- **Did:** `src/theme/` (`themeContext.ts`, `useTheme.ts`, `ThemeProvider.tsx`), `ThemeToggle.tsx` in the layout header, `data-theme` set on `<html>` inside `useEffect` (the one allowed DOM access), CSS variables for light/dark in `styles.css`; provider added around the router; tests for the provider, the toggle and the error outside the provider.
- **TODO:** Feature 6 — the student writes the "why theme is in Context and the cart is in the store" rationale (README or CHANGELOG) in their own words; E2E; README; deploy; PR (branch `state-management`, deadline 2026-12-29 01:58).

## 2026-12-24 — E2E scope and structure

- **Options considered:** a) one spec file per scenario, b) one file with shared mock, c) page-object helpers. Criteria: runs against the built app, deterministic (mocked FakeStore), readability, amount of code.
- **Decision & justification (student's words):** **a** — "because one scenario, one file."
- **Did:** first spec `e2e/add-to-cart.spec.ts` (mock with `page.route`, add two products, check count and total). Written by the assistant as the pattern for the others.
- **TODO:** README rationale; deploy; PR.

## 2026-12-24 — E2E: the other three specs written by the assistant

- **Did:** the assistant offered the student to write the remaining specs themselves; the student answered "you write". Written by the assistant: `change-quantity.spec.ts`, `cart-persists.spec.ts`, `theme-toggle.spec.ts`, same pattern (mocked API, roles and names, one scenario per file). Recorded honestly: these three specs are not the student's own code.
- **Decision & justification:** student declined to write them ("you write"). Declined by student — justification not asked.
- **TODO:** student reads the three specs and can explain each step.

## 2026-12-24 — Build base path (tooling)

- **Did:** `base: './'` in `vite.config.ts` so the built app loads its assets from a sub-path (needed for any static hosting under a repo path). No design choice. Manual check on `vite preview` against the real FakeStore API: products load, add to cart works, flyout shows `Items: 3`, `Total: $154.55`, dark theme works, browser console has no errors.
- **TODO:** deploy decision (where to host; the GitHub Pages site of this repo is already used by Task 1), Feature 6 rationale written by the student, PR.

## 2026-12-24 — Deployment

- **Options considered:** A) GitHub Pages of the same repository (replaces the Task 1 site), B) Netlify or Vercel (separate URL, needs an account), C) one Pages site with sub-folders for both tasks. Criteria: not breaking the Task 1 link, student actions needed, workflow simplicity, login needed or not.
- **Decision & justification:** student chose **A**. Declined by student — chose A but gave no reason. Justification still owed. Known consequence, told to the student: the live link in the Task 1 pull request will show this Mini-shop after the deploy.
- **Did:** `.github/workflows/deploy.yml` (same as Task 1, triggers on `state-management` and `state-management_*`); build uses `pnpm build`.
- **TODO:** push, check the Actions run and the live URL; student's Feature 6 text; PR.

## 2026-12-24 — Note: Feature 6 rationale

- **Note:** student asked the assistant to write the "why theme is in Context and the cart is in the store" text. Declined — this text is the student's own graded justification. The assistant gave sentence starters built from the student's own earlier answers; the text is still to be written by the student.

## 2026-12-24 — Styling v1 (student's design.md)

- **Did:** CSS and class names only, no behavior change: dark frosted header and cart flyout, warm neutrals, orange actions, responsive product grid and cart rows (mobile, tablet, desktop), light and dark themes. The design source is the `design.md` the student pasted. `CartRow` controls split into a small subcomponent to stay under the lint line limit.
- **TODO:** student reviews the look; next the student asked for a redesign like an online electronics shop (allo.ua style).

## 2026-12-24 — Styling v2 plan: online electronics shop look (allo.ua-like)

- **Plan (visual only, no new features, no behavior change):**
  1. Tokens: light gray page, white cards, dark text, one green accent for buy actions, big bold prices; light and dark themes keep working through the same CSS variables.
  2. Header: white sticky bar with a logo mark and text, nav links as pills (active = soft green), theme toggle on the right.
  3. Product grid: 2 columns on mobile, 3 on tablet, 4 and more on desktop; card = image on top, two-line title, large price, green "Add to cart" button; hover raises the card.
  4. Cart flyout (Feature 4): floating card at the bottom right on desktop, full-width bar at the bottom on mobile; always visible.
  5. Cart page: on desktop rows on the left and a sticky summary card (total) on the right; on mobile everything stacked.
  6. Check: screenshots at mobile, tablet, desktop in light and dark, no horizontal scroll, unit and E2E tests green.
- **Note:** the allo.ua site could not be loaded by the assistant; the plan follows the common layout of such shops and does not copy the brand's exact colors or logo.

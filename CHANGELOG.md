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

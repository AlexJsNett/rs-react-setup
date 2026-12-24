import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
} from '@tanstack/react-router';
import type { RouterHistory } from '@tanstack/react-router';
import { CartFlyout } from './components/CartFlyout';
import { ProductList } from './components/ProductList';

function RootLayout() {
  return (
    <>
      <header>
        <h1>Mini-shop</h1>
        <nav aria-label="Main">
          <Link to="/">Products</Link> <Link to="/cart">Cart</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <CartFlyout />
    </>
  );
}

const rootRoute = createRootRoute({ component: RootLayout });

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: ProductList,
});

// Placeholder: the real cart page comes in the next step.
const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: () => <h2>Cart</h2>,
});

const routeTree = rootRoute.addChildren([productsRoute, cartRoute]);

/** Hash history works on GitHub Pages without a server fallback. Tests pass a memory history. */
export function createAppRouter(history: RouterHistory = createHashHistory()) {
  return createRouter({ routeTree, history });
}

export const router = createAppRouter();

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

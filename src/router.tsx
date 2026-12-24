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
import { CartPage } from './components/CartPage';
import { ProductList } from './components/ProductList';
import { ThemeToggle } from './components/ThemeToggle';

function RootLayout() {
  return (
    <>
      <header className="site-header">
        <div className="site-header__inner container">
          <h1 className="site-title">Mini-shop</h1>
          <nav aria-label="Main" className="site-nav">
            <Link to="/">Products</Link>
            <Link to="/cart">Cart</Link>
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main className="container page">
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

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPage,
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

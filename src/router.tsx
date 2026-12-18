import {
  createBrowserHistory,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router';
import type { RouterHistory } from '@tanstack/react-router';
import { AboutPage } from './components/AboutPage.tsx';
import { CatalogPage } from './components/CatalogPage.tsx';
import { DetailsPanel } from './components/DetailsPanel.tsx';
import { Layout } from './components/Layout.tsx';
import { NotFound } from './components/NotFound.tsx';

export interface CatalogSearch {
  page: number;
  search?: string | undefined;
}

function parsePage(value: unknown): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

const rootRoute = createRootRoute({
  component: Layout,
  notFoundComponent: NotFound,
});

// Pathless layout: the list page. Its children (index and details) render beside the list
// through <Outlet />. The list stays mounted while the selected item changes.
const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'catalog',
  validateSearch: (raw: Record<string, unknown>): CatalogSearch => ({
    page: parsePage(raw.page),
    search: typeof raw.search === 'string' && raw.search !== '' ? raw.search : undefined,
  }),
  // The page is always in the URL, even by default (?page=1).
  beforeLoad: ({ location, search }) => {
    if (!new URLSearchParams(location.searchStr).has('page')) {
      throw redirect({ to: location.pathname, search, replace: true });
    }
  },
  component: CatalogPage,
});

const indexRoute = createRoute({
  getParentRoute: () => catalogRoute,
  path: '/',
});

const detailsRoute = createRoute({
  getParentRoute: () => catalogRoute,
  path: 'details/$id',
  component: DetailsPanel,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'about',
  component: AboutPage,
});

const routeTree = rootRoute.addChildren([
  catalogRoute.addChildren([indexRoute, detailsRoute]),
  aboutRoute,
]);

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    history: history ?? createBrowserHistory(),
    basepath: import.meta.env.BASE_URL,
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}

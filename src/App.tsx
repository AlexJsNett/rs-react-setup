import { RouterProvider } from '@tanstack/react-router';
import { createAppRouter } from './router.tsx';

type AppRouter = ReturnType<typeof createAppRouter>;

const defaultRouter = createAppRouter();

interface AppProps {
  router?: AppRouter;
}

export function App({ router = defaultRouter }: AppProps) {
  return <RouterProvider router={router} />;
}

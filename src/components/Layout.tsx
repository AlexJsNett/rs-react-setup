import { Link, Outlet } from '@tanstack/react-router';

export function Layout() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Character Catalog</h1>
        <nav aria-label="Main">
          <Link to="/" search={{ page: 1 }} activeOptions={{ includeSearch: false }}>
            Home
          </Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

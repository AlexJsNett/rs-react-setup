import { Link } from '@tanstack/react-router';

export function NotFound() {
  return (
    <section className="not-found">
      <h2>404 — Page not found</h2>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" search={{ page: 1 }}>
        Back to the catalog
      </Link>
    </section>
  );
}

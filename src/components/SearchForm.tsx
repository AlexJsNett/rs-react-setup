import { useNavigate } from '@tanstack/react-router';
import type { SyntheticEvent } from 'react';

interface SearchFormProps {
  search: string | undefined;
}

export function SearchForm({ search }: SearchFormProps) {
  const navigate = useNavigate();

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('search');
    const text = typeof value === 'string' ? value.trim() : '';
    // A new search always starts from page 1 and closes any open details.
    void navigate({ to: '/', search: { page: 1, search: text || undefined } });
  }

  return (
    <search>
      <form className="search-form" onSubmit={handleSubmit}>
        {/* key re-syncs the uncontrolled input when the URL changes (back/forward). */}
        <input
          key={search ?? ''}
          type="search"
          name="search"
          aria-label="Search characters"
          placeholder="Search by name"
          defaultValue={search ?? ''}
        />
        <button type="submit">Search</button>
      </form>
    </search>
  );
}

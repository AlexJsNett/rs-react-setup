import { useNavigate } from '@tanstack/react-router';

interface PaginationProps {
  page: number;
  pages: number;
  search: string | undefined;
}

export function Pagination({ page, pages, search }: PaginationProps) {
  const navigate = useNavigate();

  function goTo(target: number) {
    void navigate({ to: '.', search: { page: target, search } });
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => {
          goTo(page - 1);
        }}
      >
        Previous
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => {
          goTo(page + 1);
        }}
      >
        Next
      </button>
    </nav>
  );
}

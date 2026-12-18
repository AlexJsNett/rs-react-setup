import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi, renderApp } from './test-utils.tsx';

function deferred() {
  const gate: { promise: Promise<void>; release: () => void } = {
    promise: Promise.resolve(),
    release: () => {},
  };
  gate.promise = new Promise<void>((resolve) => {
    gate.release = resolve;
  });
  return gate;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('routing', () => {
  it('adds ?page=1 to the URL by default', async () => {
    mockApi();
    const router = renderApp('/');
    expect(await screen.findByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(router.state.location.search).toEqual({ page: 1 });
  });

  it('renders the layout with navigation around the page', async () => {
    mockApi();
    renderApp('/?page=1');
    expect(await screen.findByRole('heading', { name: 'Character Catalog' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toBeInTheDocument();
  });

  it('opens the About page from the nav and links to the course', async () => {
    mockApi();
    renderApp('/?page=1');
    await userEvent.click(await screen.findByRole('link', { name: 'About' }));
    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rs school react course/iu })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('shows a 404 page for unknown routes with a link back', async () => {
    mockApi();
    const router = renderApp('/definitely/not/here');
    expect(await screen.findByRole('heading', { name: /404/u })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: /back to the catalog/iu }));
    expect(await screen.findByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });
});

describe('pagination', () => {
  it('shows controls only after data loads and reflects the page in the URL', async () => {
    const gate = deferred();
    mockApi({ delayList: gate.promise });
    renderApp('/?page=2');
    expect(await screen.findByText('Loading characters…')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
    gate.release();
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Character 3')).toBeInTheDocument();
  });
});

describe('page navigation', () => {
  it('keeps an open detail when the page changes', async () => {
    mockApi();
    const router = renderApp('/details/1?page=1');
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/details/1');
    expect(router.state.location.search).toEqual({ page: 2 });
  });

  it('goes to the next and previous page and updates the URL', async () => {
    const spy = mockApi();
    const router = renderApp('/?page=1');
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(router.state.location.search).toEqual({ page: 2 });
    expect(spy.mock.calls.some(([url]) => String(url).includes('page=2'))).toBe(true);

    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(router.state.location.search).toEqual({ page: 1 });
  });

  it('disables Previous on the first page and Next on the last page', async () => {
    mockApi();
    renderApp('/?page=1');
    expect(await screen.findByRole('button', { name: 'Previous' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page 3 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('falls back to page 1 for an invalid page param', async () => {
    mockApi();
    const router = renderApp('/?page=abc');
    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(router.state.location.search).toEqual({ page: 1 });
  });
});

describe('search', () => {
  it('puts the search in the URL and resets the page to 1', async () => {
    const spy = mockApi();
    const router = renderApp('/?page=3');
    await screen.findByText('Page 3 of 3');
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Search characters' }),
      'rick{Enter}',
    );
    await waitFor(() => {
      expect(router.state.location.search).toEqual({ page: 1, search: 'rick' });
    });
    expect(await screen.findByText('rick 1')).toBeInTheDocument();
    expect(spy.mock.calls.some(([url]) => String(url).includes('name=rick'))).toBe(true);
  });

  it('restores the search box from the URL', async () => {
    mockApi();
    renderApp('/?page=1&search=morty');
    expect(await screen.findByText('morty 1')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('morty');
  });

  it('removes the search param when the box is cleared', async () => {
    mockApi();
    const router = renderApp('/?page=1&search=morty');
    await screen.findByText('morty 1');
    await userEvent.clear(screen.getByRole('searchbox', { name: 'Search characters' }));
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => {
      expect(router.state.location.search).toEqual({ page: 1 });
    });
  });

  it('shows an empty state when nothing matches', async () => {
    mockApi();
    renderApp('/?page=1&search=nobody');
    expect(await screen.findByText('No characters found.')).toBeInTheDocument();
  });

  it('shows an error when the API fails', async () => {
    mockApi();
    renderApp('/?page=1&search=broken');
    expect(await screen.findByRole('alert')).toHaveTextContent('500');
  });
});

describe('details (master-detail via Outlet)', () => {
  it('has no selected item on first load', async () => {
    mockApi();
    renderApp('/?page=1');
    await screen.findByText('Page 1 of 3');
    expect(screen.queryByRole('link', { name: 'Close details' })).not.toBeInTheDocument();
  });

  it('opens details beside the list, keeps page/search in the URL, and shows a loader', async () => {
    const gate = deferred();
    mockApi({ delayDetails: gate.promise });
    const router = renderApp('/?page=1&search=rick');
    await userEvent.click(await screen.findByRole('link', { name: /rick 2/u }));

    expect(await screen.findByText('Loading details…')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/details/2');
    expect(router.state.location.search).toEqual({ page: 1, search: 'rick' });
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();

    gate.release();
    const details = screen.getByRole('region', { name: 'Details' });
    expect(
      await within(details).findByRole('heading', { name: 'Character 2' }),
    ).toBeInTheDocument();
    expect(within(details).getByText('Citadel')).toBeInTheDocument();
  });

  it('closes the details and keeps the list state', async () => {
    mockApi();
    const router = renderApp('/?page=2');
    await userEvent.click(await screen.findByRole('link', { name: /character 3/iu }));
    await screen.findByRole('heading', { name: 'Character 3' });

    await userEvent.click(screen.getByRole('link', { name: 'Close details' }));
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Character 3' })).not.toBeInTheDocument();
    });
    expect(router.state.location.pathname).toBe('/');
    expect(router.state.location.search).toEqual({ page: 2 });
  });
});

describe('details from a shared URL', () => {
  it('opens details directly from a shared URL', async () => {
    mockApi();
    renderApp('/details/4?page=2');
    expect(await screen.findByRole('heading', { name: 'Character 4' })).toBeInTheDocument();
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
  });

  it('shows an error for an unknown character', async () => {
    mockApi();
    renderApp('/details/999?page=1');
    expect(await screen.findByText('Character not found')).toBeInTheDocument();
  });
});

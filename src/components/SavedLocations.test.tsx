import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { forecastBody, jsonResponse, savedLocation } from '../test-utils';
import { SavedLocations } from './SavedLocations';

describe('SavedLocations', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows an empty state', () => {
    render(<SavedLocations locations={[]} dispatch={vi.fn()} />);
    expect(screen.getByText(/no saved locations/iu)).toBeInTheDocument();
  });

  it('lists locations with cached weather', () => {
    render(<SavedLocations locations={[savedLocation]} dispatch={vi.fn()} />);
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('Paris, France')).toBeInTheDocument();
    expect(screen.getByText(/20°C/u)).toBeInTheDocument();
  });

  it('dispatches remove and refetch requests', async () => {
    const dispatch = vi.fn();
    const user = userEvent.setup();
    render(<SavedLocations locations={[savedLocation]} dispatch={dispatch} />);
    await user.click(screen.getByRole('button', { name: /refetch paris/iu }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'fetchStart', id: savedLocation.id });
    await user.click(screen.getByRole('button', { name: /remove paris/iu }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'remove', id: savedLocation.id });
  });

  it('fetches once for an item in loading status and reports success', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(forecastBody));
    vi.stubGlobal('fetch', fetchMock);
    const dispatch = vi.fn();
    render(
      <SavedLocations locations={[{ ...savedLocation, status: 'loading' }]} dispatch={dispatch} />,
    );
    expect(screen.getByText(/refreshing/iu)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refetch paris/iu })).toBeDisabled();
    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'fetchSuccess', id: savedLocation.id }),
      );
    });
  });

  it('reports a fetch failure with a readable message', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline')));
    const dispatch = vi.fn();
    render(
      <SavedLocations locations={[{ ...savedLocation, status: 'loading' }]} dispatch={dispatch} />,
    );
    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'fetchError',
        id: savedLocation.id,
        error: expect.stringMatching(/network error/iu),
      });
    });
  });

  it('aborts the request and stays silent when unmounted mid-flight', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('aborted', 'AbortError'));
          });
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const dispatch = vi.fn();
    const { unmount } = render(
      <SavedLocations locations={[{ ...savedLocation, status: 'loading' }]} dispatch={dispatch} />,
    );
    unmount();
    await Promise.resolve();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('shows the stored error for failed items', () => {
    render(
      <SavedLocations
        locations={[{ ...savedLocation, status: 'error', error: 'Boom' }]}
        dispatch={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Boom');
  });
});

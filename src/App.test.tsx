import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { STORAGE_KEY } from './hooks/useSavedLocations';
import { forecastBody, geocodeBody, jsonResponse } from './test-utils';

const fetchMock = vi.fn<typeof fetch>();

function mockHappyPath() {
  fetchMock.mockImplementation((input) =>
    Promise.resolve(
      String(input).includes('geocoding') ? jsonResponse(geocodeBody) : jsonResponse(forecastBody),
    ),
  );
}

async function search(city: string) {
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox'), city);
  await user.click(screen.getByRole('button', { name: 'Search' }));
  return user;
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders the layout', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
    expect(screen.getByText(/no saved locations/iu)).toBeInTheDocument();
  });

  it('shows loading, then the weather for the searched city', async () => {
    mockHappyPath();
    render(<App />);
    await search('Paris');
    expect(
      await screen.findByRole('article', { name: /weather in paris, france/iu }),
    ).toBeInTheDocument();
    expect(screen.getByText('20°C')).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('picking a suggestion shows that place weather without geocoding again', async () => {
    mockHappyPath();
    render(<App />);
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox'), 'Par');
    fireEvent.mouseDown(await screen.findByRole('option', { name: 'Paris, France' }));
    expect(
      await screen.findByRole('article', { name: /weather in paris, france/iu }),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('');
    const urls = fetchMock.mock.calls.map(([input]) => String(input));
    expect(urls.filter((url) => url.includes('forecast'))).toHaveLength(1);
    expect(urls.filter((url) => url.includes('count=1'))).toHaveLength(0);
  });

  it('uses the selected units', async () => {
    mockHappyPath();
    render(<App />);
    const user = userEvent.setup();
    await user.selectOptions(screen.getByRole('combobox'), 'imperial');
    await user.type(screen.getByRole('textbox'), 'Paris');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByText('68°F')).toBeInTheDocument();
  });

  it('shows a readable error when the city is not found', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    render(<App />);
    await search('Nowhereville');
    expect(await screen.findByRole('alert')).toHaveTextContent(/not found/iu);
  });

  it('shows a readable error when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));
    render(<App />);
    await search('Paris');
    expect(await screen.findByRole('alert')).toHaveTextContent(/network error/iu);
  });

  it('saves, persists, refetches and removes a location', async () => {
    mockHappyPath();
    const first = render(<App />);
    const user = await search('Paris');
    await user.click(await screen.findByRole('button', { name: /save location/iu }));
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();

    const list = screen.getByRole('list');
    expect(within(list).getByText('Paris, France')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(1);

    // Persistence across reloads.
    first.unmount();
    render(<App />);
    const restored = screen.getByRole('list');
    expect(within(restored).getByText('Paris, France')).toBeInTheDocument();

    // Refetch goes through loading back to success.
    const callsBefore = fetchMock.mock.calls.length;
    await user.click(screen.getByRole('button', { name: /refetch paris/iu }));
    await waitFor(() => {
      expect(fetchMock.mock.calls.length).toBe(callsBefore + 1);
    });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /refetch paris/iu })).toBeEnabled();
    });

    await user.click(screen.getByRole('button', { name: /remove paris/iu }));
    expect(screen.getByText(/no saved locations/iu)).toBeInTheDocument();
  });

  it('keeps the app usable and shows a fallback when a child throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(<App />);
    await userEvent.setup().click(screen.getByRole('button', { name: /throw test error/iu }));
    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
  });
});

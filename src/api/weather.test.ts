import { forecastBody, geocodeBody, jsonResponse } from '../test-utils';
import { fetchCurrentWeather, geocodeCity, isAbort, toUserMessage, WeatherError } from './weather';

const signal = new AbortController().signal;

describe('weather api', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('geocodes a city', async () => {
    fetchMock.mockResolvedValue(jsonResponse(geocodeBody));
    await expect(geocodeCity('Paris', signal)).resolves.toEqual({
      name: 'Paris',
      country: 'France',
      latitude: 48.85,
      longitude: 2.35,
    });
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('name=Paris');
  });

  it('throws a readable error when the city is unknown', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    await expect(geocodeCity('Nowhereville', signal)).rejects.toThrow(/not found/u);
  });

  it('fetches current weather', async () => {
    fetchMock.mockResolvedValue(jsonResponse(forecastBody));
    const data = await fetchCurrentWeather(48.85, 2.35, signal);
    expect(data).toMatchObject({ tempC: 20, code: 0 });
    expect(typeof data.fetchedAt).toBe('number');
  });

  it('throws when current weather is missing', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    await expect(fetchCurrentWeather(1, 2, signal)).rejects.toThrow(/not available/u);
  });

  it('reports HTTP errors', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 503));
    await expect(fetchCurrentWeather(1, 2, signal)).rejects.toThrow(/HTTP 503/u);
  });

  it('reports network errors', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(fetchCurrentWeather(1, 2, signal)).rejects.toThrow(/Network error/u);
  });

  it('reports unreadable responses', async () => {
    fetchMock.mockResolvedValue(new Response('<html>', { status: 200 }));
    await expect(fetchCurrentWeather(1, 2, signal)).rejects.toThrow(/unreadable/u);
  });

  it('lets aborts through untouched', async () => {
    const abortError = new DOMException('aborted', 'AbortError');
    fetchMock.mockRejectedValue(abortError);
    await expect(fetchCurrentWeather(1, 2, signal)).rejects.toBe(abortError);
    expect(isAbort(abortError)).toBe(true);
    expect(isAbort(new Error('x'))).toBe(false);
  });

  it('maps errors to user messages', () => {
    expect(toUserMessage(new WeatherError('Nice message'))).toBe('Nice message');
    expect(toUserMessage(new Error('internal'))).toMatch(/Something went wrong/u);
  });
});

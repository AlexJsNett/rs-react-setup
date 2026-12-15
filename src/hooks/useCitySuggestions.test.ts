import { act, renderHook } from '@testing-library/react';
import * as api from '../api/weather';
import { useCitySuggestions } from './useCitySuggestions';

const place = (name: string): api.GeoPlace => ({
  name,
  country: 'France',
  latitude: 1,
  longitude: 2,
});

async function wait(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe('useCitySuggestions', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('stays idle and sends no request below 3 letters', async () => {
    const search = vi.spyOn(api, 'searchCities');
    const { result } = renderHook(() => useCitySuggestions('Pa'));
    await wait(1000);
    expect(result.current).toEqual({ status: 'idle', places: [] });
    expect(search).not.toHaveBeenCalled();
  });

  it('waits for the typing pause, then returns the places', async () => {
    const places = [place('Paris'), place('Parma')];
    const search = vi.spyOn(api, 'searchCities').mockResolvedValue(places);
    const { result, rerender } = renderHook(({ query }) => useCitySuggestions(query), {
      initialProps: { query: '' },
    });
    rerender({ query: 'Par' });
    expect(result.current.status).toBe('loading');
    await wait(299);
    expect(search).not.toHaveBeenCalled();
    await wait(1);
    expect(search).toHaveBeenCalledWith('Par', expect.any(AbortSignal));
    expect(result.current).toEqual({ status: 'success', places });
  });

  it('reports a readable error', async () => {
    vi.spyOn(api, 'searchCities').mockRejectedValue(new api.WeatherError('Network error.'));
    const { result } = renderHook(() => useCitySuggestions('Par'));
    await wait(300);
    expect(result.current).toEqual({ status: 'error', places: [], error: 'Network error.' });
  });

  it('aborts the previous request when the text changes', async () => {
    const signals: AbortSignal[] = [];
    vi.spyOn(api, 'searchCities').mockImplementation((_query, signal) => {
      signals.push(signal);
      // Never settles: the test only inspects the abort signal.
      return new Promise<never>(() => {});
    });
    const { rerender } = renderHook(({ query }) => useCitySuggestions(query), {
      initialProps: { query: 'Par' },
    });
    await wait(300);
    rerender({ query: 'Pari' });
    await wait(300);
    expect(signals).toHaveLength(2);
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);
  });
});

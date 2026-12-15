import { useEffect, useState } from 'react';
import { fetchCurrentWeather, geocodeCity, isAbort, toUserMessage } from '../api/weather';
import type { GeoPlace } from '../api/weather';
import type { SearchResult, Status, Units } from '../types';

export interface SearchRequest {
  city: string;
  units: Units;
  /** Changes on every submit so searching the same city twice refetches. */
  id: number;
  /** A place picked from the suggestions: its coordinates are used and geocoding is skipped. */
  place?: GeoPlace;
}

export interface SearchState {
  status: Status;
  result?: SearchResult;
  error?: string;
}

interface Settled {
  requestId: number;
  outcome: { status: 'success'; result: SearchResult } | { status: 'error'; error: string };
}

/** Runs the geocode + weather fetch for the latest submitted request, inside `useEffect`. */
export function useWeatherSearch(request: SearchRequest | null): SearchState {
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    if (!request) {
      return;
    }
    const controller = new AbortController();

    (async () => {
      try {
        const place = request.place ?? (await geocodeCity(request.city, controller.signal));
        const weather = await fetchCurrentWeather(
          place.latitude,
          place.longitude,
          controller.signal,
        );
        setSettled({
          requestId: request.id,
          outcome: {
            status: 'success',
            result: {
              name: place.country ? `${place.name}, ${place.country}` : place.name,
              latitude: place.latitude,
              longitude: place.longitude,
              units: request.units,
              weather,
            },
          },
        });
      } catch (error) {
        if (isAbort(error)) {
          // Stale request: a newer one (or unmount) took over.
          return;
        }
        setSettled({
          requestId: request.id,
          outcome: { status: 'error', error: toUserMessage(error) },
        });
      }
    })();

    return () => {
      controller.abort();
    };
  }, [request]);

  if (!request) {
    return { status: 'idle' };
  }
  // Loading is derived: the current request has not produced an outcome yet.
  if (settled?.requestId !== request.id) {
    return { status: 'loading' };
  }
  return settled.outcome.status === 'success'
    ? { status: 'success', result: settled.outcome.result }
    : { status: 'error', error: settled.outcome.error };
}

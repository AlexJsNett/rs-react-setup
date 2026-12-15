import { useEffect, useState } from 'react';
import { isAbort, searchCities, toUserMessage } from '../api/weather';
import type { GeoPlace } from '../api/weather';
import { useDebouncedValue } from './useDebouncedValue';
import type { Status } from '../types';

export const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 300;

export interface SuggestionsState {
  status: Status;
  places: GeoPlace[];
  error?: string;
}

interface Settled {
  query: string;
  places: GeoPlace[];
  error?: string;
}

/** City suggestions for `query`: starts at 3 letters, waits for a typing pause, ignores stale requests. */
export function useCitySuggestions(query: string): SuggestionsState {
  const trimmed = query.trim();
  const debounced = useDebouncedValue(trimmed, DEBOUNCE_MS);
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    if (debounced.length < MIN_QUERY_LENGTH) {
      return;
    }
    const controller = new AbortController();
    searchCities(debounced, controller.signal)
      .then((places) => {
        setSettled({ query: debounced, places });
      })
      .catch((caught: unknown) => {
        if (!isAbort(caught)) {
          setSettled({ query: debounced, places: [], error: toUserMessage(caught) });
        }
      });
    return () => {
      controller.abort();
    };
  }, [debounced]);

  if (trimmed.length < MIN_QUERY_LENGTH) {
    return { status: 'idle', places: [] };
  }
  // Loading is derived: the current text has no answer yet (still waiting or fetching).
  if (settled?.query !== trimmed) {
    return { status: 'loading', places: [] };
  }
  return settled.error
    ? { status: 'error', places: [], error: settled.error }
    : { status: 'success', places: settled.places };
}

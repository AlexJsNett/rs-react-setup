import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { savedLocationsReducer } from '../state/savedLocationsReducer';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';

export const STORAGE_KEY = 'weather-dashboard:saved-locations';

export function isSavedLocationList(value: unknown): value is SavedLocation[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as SavedLocation).id === 'string' &&
        typeof (item as SavedLocation).name === 'string' &&
        typeof (item as SavedLocation).latitude === 'number' &&
        typeof (item as SavedLocation).longitude === 'number',
    )
  );
}

/** Saved locations: persisted via `useLocalStorage`, updated through the pure reducer. */
export function useSavedLocations(): [SavedLocation[], (action: SavedLocationsAction) => void] {
  const [locations, setLocations] = useLocalStorage<SavedLocation[]>(
    STORAGE_KEY,
    [],
    isSavedLocationList,
  );

  const dispatch = useCallback(
    (action: SavedLocationsAction) => {
      setLocations((current) => savedLocationsReducer(current, action));
    },
    [setLocations],
  );

  return [locations, dispatch];
}

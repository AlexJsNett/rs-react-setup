import type { SavedLocation, SearchResult, WeatherData } from '../types';

export type SavedLocationsAction =
  | { type: 'add'; result: SearchResult }
  | { type: 'remove'; id: string }
  | { type: 'fetchStart'; id: string }
  | { type: 'fetchSuccess'; id: string; weather: WeatherData }
  | { type: 'fetchError'; id: string; error: string };

export function makeLocationId(latitude: number, longitude: number): string {
  return `${latitude.toFixed(4)},${longitude.toFixed(4)}`;
}

function updateItem(
  state: SavedLocation[],
  id: string,
  update: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  return state.map((item) => (item.id === id ? update(item) : item));
}

/** Pure reducer for the saved-locations collection and each item's fetch lifecycle. */
export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      const { result } = action;
      const id = makeLocationId(result.latitude, result.longitude);
      if (state.some((item) => item.id === id)) {
        return state;
      }
      const item: SavedLocation = {
        id,
        name: result.name,
        latitude: result.latitude,
        longitude: result.longitude,
        units: result.units,
        weather: result.weather,
        status: 'success',
      };
      return [...state, item];
    }
    case 'remove':
      return state.filter((item) => item.id !== action.id);
    case 'fetchStart':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'loading',
        error: undefined,
      }));
    case 'fetchSuccess':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'success',
        weather: action.weather,
        error: undefined,
      }));
    case 'fetchError':
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'error',
        error: action.error,
      }));
    default:
      return state;
  }
}

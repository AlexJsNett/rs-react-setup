export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  /** Per-location, chosen at search time. */
  units: Units;
  /** Cached result. */
  weather?: WeatherData;
  /** Per-item fetch lifecycle. */
  status: Status;
  error?: string;
}

/** A successful search result: a resolved place plus its current weather. */
export interface SearchResult {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: WeatherData;
}

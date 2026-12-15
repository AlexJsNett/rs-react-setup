import type { SavedLocation, SearchResult, WeatherData } from './types';

export const weather: WeatherData = { tempC: 20, code: 0, fetchedAt: 1_700_000_000_000 };

export const searchResult: SearchResult = {
  name: 'Paris, France',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  weather,
};

export const savedLocation: SavedLocation = {
  id: '48.8500,2.3500',
  name: 'Paris, France',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  weather,
  status: 'success',
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

export const geocodeBody = {
  results: [{ name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 }],
};

export const forecastBody = { current: { temperature_2m: 20, weather_code: 0 } };

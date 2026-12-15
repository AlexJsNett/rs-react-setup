import type { WeatherData } from '../types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

/** Error with a message that is safe to show to the user as-is. */
export class WeatherError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WeatherError';
  }
}

export interface GeoPlace {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: {
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  }[];
}

interface ForecastResponse {
  current?: {
    temperature_2m: number;
    weather_code: number;
  };
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (isAbort(error)) {
      throw error;
    }
    throw new WeatherError('Network error. Check your connection and try again.');
  }
  if (!response.ok) {
    throw new WeatherError(`Weather service is unavailable (HTTP ${response.status}).`);
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new WeatherError('Weather service returned an unreadable response.');
  }
}

/** Resolves a city name to coordinates. Throws `WeatherError` if nothing is found. */
export async function geocodeCity(city: string, signal: AbortSignal): Promise<GeoPlace> {
  const params = new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json' });
  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params.toString()}`, signal);
  const place = data.results?.[0];
  if (!place) {
    throw new WeatherError(`City "${city}" was not found. Check the spelling and try again.`);
  }
  return {
    name: place.name,
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
  };
}

/** Returns up to 5 places whose names match `query` (used for autocomplete suggestions). */
export async function searchCities(query: string, signal: AbortSignal): Promise<GeoPlace[]> {
  const params = new URLSearchParams({ name: query, count: '5', language: 'en', format: 'json' });
  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params.toString()}`, signal);
  return (data.results ?? []).map(({ name, country, latitude, longitude }) => ({
    name,
    country,
    latitude,
    longitude,
  }));
}

/** Fetches current weather (temperature is always returned in °C; units are applied for display). */
export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: 'celsius',
  });
  const data = await getJson<ForecastResponse>(`${FORECAST_URL}?${params.toString()}`, signal);
  if (!data.current) {
    throw new WeatherError('Weather data is not available for this location.');
  }
  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}

export { isAbort };

/** Turns any thrown value into a message that can be shown to the user. */
export function toUserMessage(error: unknown): string {
  return error instanceof WeatherError ? error.message : 'Something went wrong. Please try again.';
}

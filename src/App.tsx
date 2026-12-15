import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import type { GeoPlace } from './api/weather';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { makeLocationId } from './state/savedLocationsReducer';
import type { SearchRequest } from './hooks/useWeatherSearch';
import type { Units } from './types';
import './App.css';

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const search = useWeatherSearch(request);
  const [locations, dispatch] = useSavedLocations();

  const handleSubmit = () => {
    const trimmed = city.trim();
    if (trimmed) {
      setRequest((previous) => ({ city: trimmed, units, id: (previous?.id ?? 0) + 1 }));
      setCity('');
    }
  };

  const handlePickPlace = (place: GeoPlace) => {
    setRequest((previous) => ({
      city: place.name,
      units,
      id: (previous?.id ?? 0) + 1,
      place,
    }));
  };

  const { result } = search;
  const isSaved =
    result !== undefined &&
    locations.some((item) => item.id === makeLocationId(result.latitude, result.longitude));

  return (
    <main className="app">
      <h1>Weather Dashboard</h1>
      <ErrorBoundary>
        <SearchBar
          city={city}
          units={units}
          disabled={search.status === 'loading'}
          onCityChange={setCity}
          onUnitsChange={setUnits}
          onSubmit={handleSubmit}
          onPickPlace={handlePickPlace}
        />
        <section aria-label="Search results" aria-live="polite">
          {search.status === 'loading' && <output>Loading…</output>}
          {search.status === 'error' && <p role="alert">{search.error}</p>}
          {search.status === 'success' && result && (
            <WeatherCard
              result={result}
              isSaved={isSaved}
              onSave={() => {
                dispatch({ type: 'add', result });
              }}
            />
          )}
        </section>
        <SavedLocations locations={locations} dispatch={dispatch} />
        <ErrorTrigger />
      </ErrorBoundary>
    </main>
  );
}

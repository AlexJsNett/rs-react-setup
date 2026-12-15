import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import type { GeoPlace } from '../api/weather';
import { useCitySuggestions } from '../hooks/useCitySuggestions';
import type { SuggestionsState } from '../hooks/useCitySuggestions';
import type { Units } from '../types';
import { SuggestionsList } from './SuggestionsList';

interface SearchBarProps {
  city: string;
  units: Units;
  disabled?: boolean;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: () => void;
  onPickPlace: (place: GeoPlace) => void;
}

interface SuggestionsPanelProps {
  id: string;
  suggestions: SuggestionsState;
  onPick: (place: GeoPlace) => void;
}

/** Loading, error and empty states live here, next to the input; the list only renders places. */
function SuggestionsPanel({ id, suggestions, onPick }: SuggestionsPanelProps) {
  if (suggestions.status === 'loading') {
    return <output className="suggestions-note">Searching…</output>;
  }
  if (suggestions.status === 'error') {
    return <output className="suggestions-note">{suggestions.error}</output>;
  }
  if (suggestions.places.length === 0) {
    return <output className="suggestions-note">No cities found.</output>;
  }
  return <SuggestionsList id={id} places={suggestions.places} onPick={onPick} />;
}

export function SearchBar({
  city,
  units,
  disabled = false,
  onCityChange,
  onUnitsChange,
  onSubmit,
  onPickPlace,
}: SearchBarProps) {
  const listId = useId();
  const suggestions = useCitySuggestions(city);
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const handlePick = (place: GeoPlace) => {
    onCityChange(place.name);
    setIsOpen(false);
    onPickPlace(place);
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} aria-label="Search weather">
      <div className="search-field">
        <label htmlFor="city-input" className="visually-hidden">
          City
        </label>
        <input
          id="city-input"
          type="text"
          value={city}
          placeholder="Search for a city…"
          autoComplete="off"
          onChange={(event) => {
            onCityChange(event.target.value);
            setIsOpen(true);
          }}
          onBlur={() => {
            setIsOpen(false);
          }}
        />
        {isOpen && suggestions.status !== 'idle' && (
          <SuggestionsPanel id={listId} suggestions={suggestions} onPick={handlePick} />
        )}
      </div>
      <label htmlFor="units-select" className="visually-hidden">
        Units
      </label>
      <select
        id="units-select"
        value={units}
        onChange={(event) => {
          onUnitsChange(event.target.value === 'imperial' ? 'imperial' : 'metric');
        }}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
      <button type="submit" disabled={disabled || city.trim() === ''}>
        Search
      </button>
    </form>
  );
}

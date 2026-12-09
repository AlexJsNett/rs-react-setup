import type { FormEvent } from 'react';
import type { Units } from '../types';

interface SearchBarProps {
  city: string;
  units: Units;
  disabled?: boolean;
  onCityChange: (city: string) => void;
  onUnitsChange: (units: Units) => void;
  onSubmit: () => void;
}

export function SearchBar({
  city,
  units,
  disabled = false,
  onCityChange,
  onUnitsChange,
  onSubmit,
}: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} aria-label="Search weather">
      <label htmlFor="city-input" className="visually-hidden">
        City
      </label>
      <input
        id="city-input"
        type="text"
        value={city}
        placeholder="Search for a city…"
        onChange={(event) => {
          onCityChange(event.target.value);
        }}
      />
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

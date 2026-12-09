import { describeWeatherCode, formatTemp, formatTime } from '../utils/format';
import type { SearchResult } from '../types';

interface WeatherCardProps {
  result: SearchResult;
  isSaved: boolean;
  onSave: () => void;
}

export function WeatherCard({ result, isSaved, onSave }: WeatherCardProps) {
  const { name, units, weather } = result;
  return (
    <article className="card" aria-label={`Current weather in ${name}`}>
      <h2>{name}</h2>
      <p className="temp">{formatTemp(weather.tempC, units)}</p>
      <p>{describeWeatherCode(weather.code)}</p>
      <p className="muted">Updated {formatTime(weather.fetchedAt)}</p>
      <button type="button" onClick={onSave} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save location'}
      </button>
    </article>
  );
}

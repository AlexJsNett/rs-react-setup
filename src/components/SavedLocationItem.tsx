import { useEffect } from 'react';
import { fetchCurrentWeather, isAbort, toUserMessage } from '../api/weather';
import { describeWeatherCode, formatTemp, formatTime } from '../utils/format';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';

interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: (action: SavedLocationsAction) => void;
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, name, latitude, longitude, units, weather, status, error } = location;

  // Each refetch is "request a fetch" (status -> loading); the effect performs it.
  useEffect(() => {
    if (status !== 'loading') {
      return;
    }
    const controller = new AbortController();
    fetchCurrentWeather(latitude, longitude, controller.signal)
      .then((data) => {
        dispatch({ type: 'fetchSuccess', id, weather: data });
      })
      .catch((caught: unknown) => {
        if (!isAbort(caught)) {
          dispatch({ type: 'fetchError', id, error: toUserMessage(caught) });
        }
      });
    return () => {
      controller.abort();
    };
  }, [status, id, latitude, longitude, dispatch]);

  return (
    <li className="saved-item">
      <div>
        <strong>{name}</strong>
        {weather && (
          <p>
            {formatTemp(weather.tempC, units)} · {describeWeatherCode(weather.code)}
            <span className="muted"> (updated {formatTime(weather.fetchedAt)})</span>
          </p>
        )}
        {status === 'loading' && <output>Refreshing…</output>}
        {status === 'error' && <p role="alert">{error ?? 'Failed to refresh.'}</p>}
      </div>
      <div className="actions">
        <button
          type="button"
          disabled={status === 'loading'}
          onClick={() => {
            dispatch({ type: 'fetchStart', id });
          }}
          aria-label={`Refetch ${name}`}
        >
          Refetch
        </button>
        <button
          type="button"
          onClick={() => {
            dispatch({ type: 'remove', id });
          }}
          aria-label={`Remove ${name}`}
        >
          Remove
        </button>
      </div>
    </li>
  );
}

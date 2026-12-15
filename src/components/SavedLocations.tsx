import { SavedLocationItem } from './SavedLocationItem';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: (action: SavedLocationsAction) => void;
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  return (
    <section aria-labelledby="saved-heading">
      <h2 id="saved-heading">Saved locations</h2>
      {locations.length === 0 ? (
        <p className="muted">No saved locations yet. Search for a city and save it.</p>
      ) : (
        <ul className="saved-list">
          {locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}

import type { MouseEvent } from 'react';
import type { GeoPlace } from '../api/weather';

interface SuggestionsListProps {
  /** Becomes the listbox id; the input points to it with `aria-controls`. */
  id: string;
  places: GeoPlace[];
  onPick: (place: GeoPlace) => void;
}

export function optionId(listId: string, index: number): string {
  return `${listId}-option-${index}`;
}

export function placeLabel(place: GeoPlace): string {
  return place.country ? `${place.name}, ${place.country}` : place.name;
}

/** Renders the suggestions only. Loading, error and empty states belong to the parent. */
export function SuggestionsList({ id, places, onPick }: SuggestionsListProps) {
  if (places.length === 0) {
    return null;
  }

  return (
    // The WAI-ARIA combobox pattern needs listbox/option roles on a list: a native <select> or
    // <datalist> cannot keep focus in the input. Hence these two jsx-a11y rules are disabled here.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role, jsx-a11y/prefer-tag-over-role
    <ul id={id} role="listbox" aria-label="City suggestions" className="suggestions">
      {places.map((place, index) => (
        <li
          key={`${place.latitude},${place.longitude}`}
          id={optionId(id, index)}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role, jsx-a11y/prefer-tag-over-role
          role="option"
          aria-selected={false}
          onMouseDown={(event: MouseEvent<HTMLLIElement>) => {
            // Keep focus in the input: without this the input blurs before the pick is handled.
            event.preventDefault();
            onPick(place);
          }}
        >
          {placeLabel(place)}
        </li>
      ))}
    </ul>
  );
}

import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import type { GeoPlace } from '../api/weather';
import { SuggestionsList } from './SuggestionsList';

const paris: GeoPlace = { name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 };
const parma: GeoPlace = { name: 'Parma', latitude: 44.8, longitude: 10.33 };

describe('SuggestionsList', () => {
  it('renders each place as an option, with the country when known', () => {
    render(<SuggestionsList id="list" places={[paris, parma]} onPick={vi.fn()} />);
    expect(screen.getByRole('listbox', { name: /city suggestions/iu })).toHaveAttribute(
      'id',
      'list',
    );
    const options = screen.getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual(['Paris, France', 'Parma']);
    expect(options[1]).toHaveAttribute('id', 'list-option-1');
  });

  it('renders nothing when there are no places', () => {
    const { container } = render(<SuggestionsList id="list" places={[]} onPick={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('picks on mouse down and keeps focus in the input', () => {
    const onPick = vi.fn();
    render(<SuggestionsList id="list" places={[paris]} onPick={onPick} />);
    const option = screen.getByRole('option', { name: 'Paris, France' });
    const mouseDown = createEvent.mouseDown(option);
    fireEvent(option, mouseDown);
    expect(onPick).toHaveBeenCalledWith(paris);
    expect(mouseDown.defaultPrevented).toBe(true);
  });
});

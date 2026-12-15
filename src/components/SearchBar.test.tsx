import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import * as api from '../api/weather';
import type { GeoPlace } from '../api/weather';
import { SearchBar } from './SearchBar';

const paris: GeoPlace = { name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35 };

function setup(overrides: Partial<Parameters<typeof SearchBar>[0]> = {}) {
  const props = {
    city: 'Paris',
    units: 'metric' as const,
    onCityChange: vi.fn(),
    onUnitsChange: vi.fn(),
    onSubmit: vi.fn(),
    onPickPlace: vi.fn(),
    ...overrides,
  };
  render(<SearchBar {...props} />);
  return props;
}

/** Real typing needs real state, so the controlled input gets a tiny parent. */
function Harness({ onPickPlace }: { onPickPlace: (place: GeoPlace) => void }) {
  const [city, setCity] = useState('');
  return (
    <SearchBar
      city={city}
      units="metric"
      onCityChange={setCity}
      onUnitsChange={vi.fn()}
      onSubmit={vi.fn()}
      onPickPlace={onPickPlace}
    />
  );
}

describe('SearchBar', () => {
  beforeEach(() => {
    vi.spyOn(api, 'searchCities').mockResolvedValue([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports typing', async () => {
    const props = setup({ city: '' });
    await userEvent.setup().type(screen.getByRole('textbox'), 'a');
    expect(props.onCityChange).toHaveBeenCalledWith('a');
  });

  it('reports unit changes', async () => {
    const props = setup();
    await userEvent.setup().selectOptions(screen.getByRole('combobox'), 'imperial');
    expect(props.onUnitsChange).toHaveBeenCalledWith('imperial');
    await userEvent.setup().selectOptions(screen.getByRole('combobox'), 'metric');
    expect(props.onUnitsChange).toHaveBeenCalledWith('metric');
  });

  it('submits on click', async () => {
    const props = setup();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Search' }));
    expect(props.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables Search for an empty city or while disabled', () => {
    setup({ city: '   ' });
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });

  it('disables Search while loading', () => {
    setup({ disabled: true });
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });
});

describe('SearchBar suggestions', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows no suggestions and sends no request below 3 letters', async () => {
    const search = vi.spyOn(api, 'searchCities').mockResolvedValue([paris]);
    render(<Harness onPickPlace={vi.fn()} />);
    await userEvent.setup().type(screen.getByRole('textbox'), 'Pa');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(search).not.toHaveBeenCalled();
  });

  it('shows suggestions from 3 letters', async () => {
    vi.spyOn(api, 'searchCities').mockResolvedValue([paris]);
    render(<Harness onPickPlace={vi.fn()} />);
    await userEvent.setup().type(screen.getByRole('textbox'), 'Par');
    expect(await screen.findByRole('option', { name: 'Paris, France' })).toBeInTheDocument();
  });

  it('shows a searching note while waiting', async () => {
    vi.spyOn(api, 'searchCities').mockResolvedValue([paris]);
    render(<Harness onPickPlace={vi.fn()} />);
    await userEvent.setup().type(screen.getByRole('textbox'), 'Par');
    expect(screen.getByText('Searching…')).toBeInTheDocument();
    await screen.findByRole('listbox');
  });

  it('shows a note when nothing is found', async () => {
    vi.spyOn(api, 'searchCities').mockResolvedValue([]);
    render(<Harness onPickPlace={vi.fn()} />);
    await userEvent.setup().type(screen.getByRole('textbox'), 'Zzz');
    expect(await screen.findByText('No cities found.')).toBeInTheDocument();
  });

  it('shows a readable error', async () => {
    vi.spyOn(api, 'searchCities').mockRejectedValue(new api.WeatherError('Network error.'));
    render(<Harness onPickPlace={vi.fn()} />);
    await userEvent.setup().type(screen.getByRole('textbox'), 'Par');
    expect(await screen.findByText('Network error.')).toBeInTheDocument();
  });

  it('picking a suggestion reports the place, fills the input and closes the list', async () => {
    vi.spyOn(api, 'searchCities').mockResolvedValue([paris]);
    const onPickPlace = vi.fn();
    render(<Harness onPickPlace={onPickPlace} />);
    await userEvent.setup().type(screen.getByRole('textbox'), 'Par');
    fireEvent.mouseDown(await screen.findByRole('option', { name: 'Paris, France' }));
    expect(onPickPlace).toHaveBeenCalledWith(paris);
    expect(screen.getByRole('textbox')).toHaveValue('Paris');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes the list when the input loses focus', async () => {
    vi.spyOn(api, 'searchCities').mockResolvedValue([paris]);
    const user = userEvent.setup();
    render(<Harness onPickPlace={vi.fn()} />);
    await user.type(screen.getByRole('textbox'), 'Par');
    await screen.findByRole('listbox');
    await user.tab();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { searchResult } from '../test-utils';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard', () => {
  it('shows place, temperature in the chosen units and description', () => {
    render(
      <WeatherCard
        result={{ ...searchResult, units: 'imperial' }}
        isSaved={false}
        onSave={vi.fn()}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Paris, France' })).toBeInTheDocument();
    expect(screen.getByText('68°F')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();
  });

  it('lets the user save', async () => {
    const onSave = vi.fn();
    render(<WeatherCard result={searchResult} isSaved={false} onSave={onSave} />);
    await userEvent.setup().click(screen.getByRole('button', { name: /save location/iu }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('disables the button when already saved', () => {
    render(<WeatherCard result={searchResult} isSaved onSave={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
  });
});

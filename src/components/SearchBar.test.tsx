import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

function setup(overrides: Partial<Parameters<typeof SearchBar>[0]> = {}) {
  const props = {
    city: 'Paris',
    units: 'metric' as const,
    onCityChange: vi.fn(),
    onUnitsChange: vi.fn(),
    onSubmit: vi.fn(),
    ...overrides,
  };
  render(<SearchBar {...props} />);
  return props;
}

describe('SearchBar', () => {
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

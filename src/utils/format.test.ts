import { convertTemp, describeWeatherCode, formatTemp, formatTime } from './format';

describe('format utils', () => {
  it('converts and formats temperatures', () => {
    expect(convertTemp(100, 'imperial')).toBe(212);
    expect(convertTemp(20, 'metric')).toBe(20);
    expect(formatTemp(20, 'metric')).toBe('20°C');
    expect(formatTemp(20, 'imperial')).toBe('68°F');
  });

  it.each([
    [0, 'Clear sky'],
    [2, 'Partly cloudy'],
    [3, 'Overcast'],
    [45, 'Fog'],
    [53, 'Drizzle'],
    [63, 'Rain'],
    [73, 'Snow'],
    [81, 'Rain showers'],
    [86, 'Snow showers'],
    [95, 'Thunderstorm'],
    [10, 'Unknown'],
  ])('describes code %i as %s', (code, label) => {
    expect(describeWeatherCode(code)).toBe(label);
  });

  it('formats a timestamp as time', () => {
    expect(formatTime(1_700_000_000_000)).toMatch(/\d/u);
  });
});

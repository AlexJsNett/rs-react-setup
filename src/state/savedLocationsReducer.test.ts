import { savedLocation, searchResult, weather } from '../test-utils';
import { makeLocationId, savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocationsAction } from './savedLocationsReducer';

describe('savedLocationsReducer', () => {
  it('adds a location from a search result with success status', () => {
    const state = savedLocationsReducer([], { type: 'add', result: searchResult });
    expect(state).toEqual([savedLocation]);
  });

  it('does not add the same place twice', () => {
    const state = savedLocationsReducer([savedLocation], { type: 'add', result: searchResult });
    expect(state).toEqual([savedLocation]);
  });

  it('removes a location by id', () => {
    expect(
      savedLocationsReducer([savedLocation], { type: 'remove', id: savedLocation.id }),
    ).toEqual([]);
  });

  it('walks the fetch lifecycle idle -> loading -> success', () => {
    const loading = savedLocationsReducer([{ ...savedLocation, error: 'old' }], {
      type: 'fetchStart',
      id: savedLocation.id,
    });
    expect(loading[0]).toMatchObject({ status: 'loading', error: undefined });

    const fresh = { ...weather, tempC: 25 };
    const success = savedLocationsReducer(loading, {
      type: 'fetchSuccess',
      id: savedLocation.id,
      weather: fresh,
    });
    expect(success[0]).toMatchObject({ status: 'success', weather: fresh });
  });

  it('stores the error message on failure', () => {
    const state = savedLocationsReducer([savedLocation], {
      type: 'fetchError',
      id: savedLocation.id,
      error: 'boom',
    });
    expect(state[0]).toMatchObject({ status: 'error', error: 'boom' });
  });

  it('only changes the targeted item and never mutates the input', () => {
    const other = { ...savedLocation, id: 'other' };
    const input = [savedLocation, other];
    const snapshot = structuredClone(input);
    const state = savedLocationsReducer(input, { type: 'fetchStart', id: 'other' });
    expect(state[0]).toBe(savedLocation);
    expect(state[1]?.status).toBe('loading');
    expect(input).toEqual(snapshot);
  });

  it('returns the same state for an unknown action', () => {
    const state = [savedLocation];
    const action = { type: 'nope' } as unknown as SavedLocationsAction;
    expect(savedLocationsReducer(state, action)).toBe(state);
  });

  it('builds stable ids from coordinates', () => {
    expect(makeLocationId(48.85, 2.35)).toBe('48.8500,2.3500');
  });
});

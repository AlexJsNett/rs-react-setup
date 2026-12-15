import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const isNumberArray = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'number');

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    expect(result.current[0]).toBe('init');
  });

  it('reads an existing value from storage', () => {
    window.localStorage.setItem('k', JSON.stringify('stored'));
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    expect(result.current[0]).toBe('stored');
  });

  it('writes updates to storage, including functional updates', () => {
    const { result } = renderHook(() => useLocalStorage<number[]>('k', []));
    act(() => {
      result.current[1]([1]);
    });
    act(() => {
      result.current[1]((previous) => [...previous, 2]);
    });
    expect(result.current[0]).toEqual([1, 2]);
    expect(JSON.parse(window.localStorage.getItem('k') ?? 'null')).toEqual([1, 2]);
  });

  it('falls back to the initial value on corrupted JSON', () => {
    window.localStorage.setItem('k', '{not json');
    const { result } = renderHook(() => useLocalStorage('k', 'init'));
    expect(result.current[0]).toBe('init');
  });

  it('falls back to the initial value when validation fails', () => {
    window.localStorage.setItem('k', JSON.stringify(['a']));
    const { result } = renderHook(() => useLocalStorage<number[]>('k', [], isNumberArray));
    expect(result.current[0]).toEqual([]);
  });

  it('keeps working in memory when storage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    const { result } = renderHook(() => useLocalStorage('k', 'a'));
    act(() => {
      result.current[1]('b');
    });
    expect(result.current[0]).toBe('b');
    vi.restoreAllMocks();
  });
});

import { act, renderHook } from '@testing-library/react';
import { NO_ACTIVE, useListNavigation } from './useListNavigation';

describe('useListNavigation', () => {
  it('starts with no highlighted row', () => {
    const { result } = renderHook(() => useListNavigation(3));
    expect(result.current.activeIndex).toBe(NO_ACTIVE);
  });

  it('moves down one row at a time and stops at the last row', () => {
    const { result } = renderHook(() => useListNavigation(2));
    act(() => {
      result.current.moveDown();
    });
    expect(result.current.activeIndex).toBe(0);
    act(() => {
      result.current.moveDown();
      result.current.moveDown();
    });
    expect(result.current.activeIndex).toBe(1);
  });

  it('moves up and stops at the first row', () => {
    const { result } = renderHook(() => useListNavigation(3));
    act(() => {
      result.current.moveDown();
      result.current.moveDown();
    });
    act(() => {
      result.current.moveUp();
    });
    expect(result.current.activeIndex).toBe(0);
    act(() => {
      result.current.moveUp();
    });
    expect(result.current.activeIndex).toBe(0);
  });

  it('keeps "no highlight" when moving up from nothing', () => {
    const { result } = renderHook(() => useListNavigation(3));
    act(() => {
      result.current.moveUp();
    });
    expect(result.current.activeIndex).toBe(NO_ACTIVE);
  });

  it('does nothing for an empty list', () => {
    const { result } = renderHook(() => useListNavigation(0));
    act(() => {
      result.current.moveDown();
    });
    expect(result.current.activeIndex).toBe(NO_ACTIVE);
  });

  it('clears the highlight on reset', () => {
    const { result } = renderHook(() => useListNavigation(3));
    act(() => {
      result.current.moveDown();
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.activeIndex).toBe(NO_ACTIVE);
  });

  it('never points past the end when the list shrinks', () => {
    const { result, rerender } = renderHook(({ length }) => useListNavigation(length), {
      initialProps: { length: 5 },
    });
    act(() => {
      for (let step = 0; step < 5; step += 1) {
        result.current.moveDown();
      }
    });
    expect(result.current.activeIndex).toBe(4);
    rerender({ length: 2 });
    expect(result.current.activeIndex).toBe(1);
  });
});

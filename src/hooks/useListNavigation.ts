import { useCallback, useState } from 'react';

/** Value of `activeIndex` when no row is highlighted. */
export const NO_ACTIVE = -1;

export interface ListNavigation {
  activeIndex: number;
  moveDown: () => void;
  moveUp: () => void;
  reset: () => void;
}

/** Keeps the highlighted row of a list of `length` rows. Arrows stop at the ends (no wrap-around). */
export function useListNavigation(length: number): ListNavigation {
  const [index, setIndex] = useState(NO_ACTIVE);
  // The list can shrink while a row is highlighted: never point past its last row.
  const activeIndex = Math.min(index, length - 1);

  const moveDown = useCallback(() => {
    setIndex((previous) => Math.min(Math.min(previous, length - 1) + 1, length - 1));
  }, [length]);

  const moveUp = useCallback(() => {
    setIndex((previous) => {
      const current = Math.min(previous, length - 1);
      return current <= 0 ? current : current - 1;
    });
  }, [length]);

  const reset = useCallback(() => {
    setIndex(NO_ACTIVE);
  }, []);

  return { activeIndex, moveDown, moveUp, reset };
}

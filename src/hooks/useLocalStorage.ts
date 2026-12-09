import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

function readStorage<T>(key: string, initialValue: T, isValid?: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return initialValue;
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValid && !isValid(parsed)) {
      return initialValue;
    }
    return parsed as T;
  } catch {
    return initialValue;
  }
}

/**
 * `useState` that is persisted in `localStorage` under `key`.
 * Corrupted or invalid stored data falls back to `initialValue`.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  isValid?: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStorage(key, initialValue, isValid));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be full or blocked (private mode). The in-memory state still works.
    }
  }, [key, value]);

  return [value, setValue];
}

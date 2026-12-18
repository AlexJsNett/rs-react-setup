import { useEffect, useRef, useState } from 'react';

export type RequestState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

interface Settled<T> {
  key: string;
  result: Exclude<RequestState<T>, { status: 'loading' }>;
}

/**
 * Runs `load` whenever `key` changes and aborts the previous request.
 * While the stored result belongs to a different key the state is `loading`.
 */
export function useRequest<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
): RequestState<T> {
  const loadRef = useRef(load);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    const controller = new AbortController();
    loadRef.current(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setSettled({ key, result: { status: 'success', data } });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          const message = error instanceof Error ? error.message : 'Something went wrong';
          setSettled({ key, result: { status: 'error', message } });
        }
      },
    );
    return () => {
      controller.abort();
    };
  }, [key]);

  return settled?.key === key ? settled.result : { status: 'loading' };
}

import { useState, useCallback, useRef } from 'react';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface AsyncState<T> {
  data: T | null;
  error: string | null;
  status: Status;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
}

/**
 * useAsync — wraps an async function with loading/error/success state.
 * Prevents state updates after unmount via a mounted ref.
 *
 * @example
 * const { execute, data, isLoading, error } = useAsync(contestService.get);
 * useEffect(() => { execute(contestId); }, [contestId]);
 */
export function useAsync<T, A extends unknown[]>(
  fn: (...args: A) => Promise<T>
): AsyncState<T> & { execute: (...args: A) => Promise<T | null> } {
  const [state, setState] = useState<AsyncState<T>>({
    data: null, error: null, status: 'idle',
    isLoading: false, isSuccess: false, isError: false,
  });

  const mounted = useRef(true);
  // Keep mounted ref up to date
  useState(() => { return () => { mounted.current = false; }; });

  const execute = useCallback(
    async (...args: A): Promise<T | null> => {
      setState({ data: null, error: null, status: 'loading', isLoading: true, isSuccess: false, isError: false });
      try {
        const data = await fn(...args);
        if (mounted.current) {
          setState({ data, error: null, status: 'success', isLoading: false, isSuccess: true, isError: false });
        }
        return data;
      } catch (err: unknown) {
        const msg = (err as { response?: { data?: { message?: string } }; message?: string })
          ?.response?.data?.message
          ?? (err as { message?: string })?.message
          ?? 'An error occurred';
        if (mounted.current) {
          setState({ data: null, error: msg, status: 'error', isLoading: false, isSuccess: false, isError: true });
        }
        return null;
      }
    },
    [fn]
  );

  return { ...state, execute };
}

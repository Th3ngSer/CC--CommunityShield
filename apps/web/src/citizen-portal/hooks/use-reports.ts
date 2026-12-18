'use client';

import { useCallback, useEffect, useState } from 'react';

import { fetchReport, fetchReports } from '../api/report-api';
import { UNKNOWN_ERROR } from '../lib/translations';

interface LoadState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}

/** `load` must be stable. It runs again whenever `refreshKey` changes. */
export function useLoad<T>(load: () => Promise<T>, refreshKey = ''): LoadState<T> {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({
    data: null,
    error: null,
    loading: true,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => {
        if (!cancelled) setState({ data, error: null, loading: false });
      })
      .catch((err: unknown) => {
        const error = err instanceof Error ? err.message : UNKNOWN_ERROR;
        if (!cancelled) setState({ data: null, error, loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, [load, attempt, refreshKey]);

  const reload = useCallback(() => setAttempt((current) => current + 1), []);
  return { ...state, reload };
}

export function useReports(refreshKey?: string) {
  return useLoad(fetchReports, refreshKey);
}

export function useReport(id: string) {
  return useLoad(useCallback(() => fetchReport(id), [id]));
}

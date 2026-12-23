'use client';

import { useEffect, useState } from 'react';

export type ApiHealth = 'checking' | 'ok' | 'error';

export function useApiHealth() {
  const [state, setState] = useState<ApiHealth>('checking');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/v1/health', { signal: controller.signal })
      .then((response) => setState(response.ok ? 'ok' : 'error'))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setState('error');
      });
    return () => controller.abort();
  }, []);

  return state;
}

'use client';

import type { HealthResponse } from '@communityshield/contracts';
import { useEffect, useState } from 'react';

type CheckState = 'checking' | 'ok' | 'error';

export function HealthStatus() {
  const [state, setState] = useState<CheckState>('checking');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/v1/health', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Health check failed');
        const health = (await response.json()) as HealthResponse;
        setState(health.status === 'ok' ? 'ok' : 'error');
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setState('error');
      });
    return () => controller.abort();
  }, []);

  const label =
    state === 'checking'
      ? 'Checking API…'
      : state === 'ok'
        ? 'API is available'
        : 'API is unavailable';
  return (
    <div className="status" data-state={state} role="status" aria-live="polite">
      <span className="status-dot" aria-hidden="true" />
      {label}
    </div>
  );
}

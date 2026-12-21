'use client';

import { useCallback, useEffect, useState } from 'react';

import { fetchIncident, fetchIncidents, rejectIncident, verifyIncident } from '../api/api';
import type { AdminIncident } from '../types/types';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export function useIncidents() {
  const [incidents, setIncidents] = useState<AdminIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    let cancelled = false;

    fetchIncidents()
      .then((result) => {
        if (!cancelled) {
          setIncidents(result);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(load, [load]);

  const refresh = () => {
    setLoading(true);
    load();
  };

  const replace = (updated: AdminIncident) =>
    setIncidents((current) =>
      current.map((incident) => (incident.id === updated.id ? updated : incident)),
    );

  const verify = async (id: string) => replace(await verifyIncident(id));

  const reject = async (id: string, reason: string) => replace(await rejectIncident(id, reason));

  return { incidents, loading, error, refresh, verify, reject };
}

export function useIncident(id: string) {
  const [incident, setIncident] = useState<AdminIncident | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchIncident(id)
      .then((result) => {
        if (!cancelled) {
          setIncident(result);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const verify = async () => setIncident(await verifyIncident(id));

  const reject = async (reason: string) => setIncident(await rejectIncident(id, reason));

  return { incident, loading, error, verify, reject };
}

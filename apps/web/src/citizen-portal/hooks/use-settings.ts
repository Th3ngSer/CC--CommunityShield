'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

import type { Language } from '../lib/translate';

export interface CitizenSettings {
  language: Language;
  floodWarnings: boolean;
  reportUpdates: boolean;
}

const STORAGE_KEY = 'communityshield.citizen.settings';
const DEFAULTS: CitizenSettings = { language: 'EN', floodWarnings: true, reportUpdates: true };

const listeners = new Set<() => void>();
// Used when the browser blocks storage, so settings still work until a reload.
let fallback = '';

function read(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(value: string): void {
  fallback = value;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Keep the in-memory value.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

function parse(raw: string): CitizenSettings {
  try {
    const stored = JSON.parse(raw || '{}') as Partial<Record<keyof CitizenSettings, unknown>>;
    return {
      language: stored.language === 'KH' ? 'KH' : 'EN',
      floodWarnings: stored.floodWarnings !== false,
      reportUpdates: stored.reportUpdates !== false,
    };
  } catch {
    return DEFAULTS;
  }
}

/** Settings are kept on this device, because the API has no profile settings. */
export function useSettings() {
  const raw = useSyncExternalStore(subscribe, read, () => '');
  const settings = useMemo(() => parse(raw), [raw]);
  const update = useCallback((changes: Partial<CitizenSettings>) => {
    write(JSON.stringify({ ...parse(read()), ...changes }));
  }, []);
  return { settings, update };
}

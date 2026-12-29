import { useSyncExternalStore } from 'react';

/**
 * A value kept in localStorage and shared by every component that reads it.
 * Storage can be unavailable (private mode, blocked site data), so reads fall
 * back to the default and writes still update the in-memory copy.
 */
export function createBrowserStore<T>(key: string, fallback: T, parse: (raw: unknown) => T) {
  const listeners = new Set<() => void>();
  let cached: T | undefined;

  function read(): T {
    if (cached !== undefined) return cached;
    try {
      const raw = window.localStorage.getItem(key);
      cached = raw === null ? fallback : parse(JSON.parse(raw));
    } catch {
      cached = fallback;
    }
    return cached;
  }

  function write(next: T) {
    cached = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Keep the in-memory value when storage is blocked.
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function useValue(): T {
    return useSyncExternalStore(subscribe, read, () => fallback);
  }

  return { useValue, write, read };
}

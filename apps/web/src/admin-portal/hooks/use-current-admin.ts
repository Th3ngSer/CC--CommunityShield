'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { fetchCurrentUser, logout } from '@/auth/api/auth-api';
import type { AdminUser } from '../types/types';

/** The signed-in admin. RequireRole has already checked the role; the API enforces it. */
async function fetchCurrentAdmin(): Promise<AdminUser> {
  const user = await fetchCurrentUser();
  if (user.role !== 'ADMIN') throw new Error('This account is not an administrator.');
  return user;
}

export function useCurrentAdmin() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCurrentAdmin()
      .then((user) => {
        if (!cancelled) setAdmin(user);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load account.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { admin, error };
}

/** Ends the session and returns to the admin sign-in page. */
export function useLogout() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logOut() {
    setLoggingOut(true);
    try {
      await logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      setLoggingOut(false);
    }
  }

  return { logOut, loggingOut };
}

export function initialsOf(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'AD'
  );
}

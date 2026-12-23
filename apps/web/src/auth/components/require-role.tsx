'use client';

import type { UserRole } from '@communityshield/contracts';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { fetchCurrentUser, NotSignedInError } from '../api/auth-api';
import { ROLE_HOME } from '../lib/roles';

interface RequireRoleProps {
  role: UserRole;
  /** Matches the portal behind it so the check does not flash a different colour. */
  tone?: 'dark' | 'light';
  children: ReactNode;
}

type Check = 'checking' | 'allowed' | 'redirecting' | 'failed';

/**
 * Shows a portal only to signed-in users with `role`. Others go to /login
 * (and come back afterwards) or to their own portal. This is a convenience
 * for the UI only: the API must still check the role on every request.
 */
export function RequireRole({ role, tone = 'dark', children }: RequireRoleProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [check, setCheck] = useState<Check>('checking');

  useEffect(() => {
    let cancelled = false;

    fetchCurrentUser()
      .then((user) => {
        if (cancelled) return;
        if (user.role === role) {
          setCheck('allowed');
        } else {
          setCheck('redirecting');
          router.replace(ROLE_HOME[user.role]);
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof NotSignedInError) {
          setCheck('redirecting');
          const next = `${pathname}${window.location.search}`;
          router.replace(`/login?next=${encodeURIComponent(next)}`);
        } else {
          setCheck('failed');
        }
      });

    return () => {
      cancelled = true;
    };
    // Re-checked on navigation, so an expired session is noticed on the next page.
  }, [role, router, pathname]);

  if (check === 'allowed') return <>{children}</>;

  const dark = tone === 'dark';
  return (
    <div
      className={`flex min-h-screen items-center justify-center px-4 text-sm ${
        dark ? 'bg-[#070E1A] text-slate-400' : 'bg-sky-50 text-slate-600'
      }`}
    >
      {check === 'failed' ? (
        <p role="alert" className="text-center">
          Could not check your sign-in.{' '}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={`cursor-pointer font-semibold underline ${
              dark ? 'text-[#60A5FA]' : 'text-blue-700'
            }`}
          >
            Try again
          </button>
        </p>
      ) : (
        <p aria-live="polite">Checking your sign-in...</p>
      )}
    </div>
  );
}

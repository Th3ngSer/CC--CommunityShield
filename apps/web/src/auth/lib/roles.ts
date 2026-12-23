import type { UserRole } from '@communityshield/contracts';

/** Where each role lands after signing in. */
export const ROLE_HOME: Record<UserRole, string> = {
  ADMIN: '/admin',
  RESPONDER: '/responder',
  CITIZEN: '/citizen',
};

function isInsidePortal(path: string, role: UserRole) {
  const home = ROLE_HOME[role];
  return path === home || path.startsWith(`${home}/`) || path.startsWith(`${home}?`);
}

/**
 * The page to open after sign-in: `next` when it is a same-site path inside
 * the user's own portal, otherwise the portal home. Anything else (another
 * portal, `//evil.example`, a full URL) is ignored.
 */
export function landingPath(role: UserRole, next?: string | null): string {
  if (next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\')) {
    if (isInsidePortal(next, role)) return next;
  }
  return ROLE_HOME[role];
}

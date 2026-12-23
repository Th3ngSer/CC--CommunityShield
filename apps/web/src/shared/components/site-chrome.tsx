'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// The portals and the citizen sign-in pages render their own full-screen layout,
// so the public site header and footer are hidden there.
function useHasPortalShell() {
  const pathname = usePathname();
  return ['/admin', '/citizen', '/responder', '/register', '/login'].some((portal) =>
    pathname.startsWith(portal),
  );
}

export function SiteHeader() {
  if (useHasPortalShell()) return null;

  return (
    <header className="site-header">
      <Link className="brand" href="/">
        CommunityShield
      </Link>
      <nav aria-label="Portal navigation">
        <Link href="/citizen">Citizen</Link>
        <Link href="/admin">Admin</Link>
        <Link href="/responder">Responder</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  if (useHasPortalShell()) return null;

  return (
    <footer className="site-footer">
      Academic prototype only — submitting a report does not dispatch real emergency help.
    </footer>
  );
}

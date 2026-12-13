'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

// The admin portal renders its own full-screen shell, so the public site
// header and footer are hidden there.
function useIsAdminRoute() {
  return usePathname().startsWith('/admin');
}

export function SiteHeader() {
  if (useIsAdminRoute()) return null;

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
  if (useIsAdminRoute()) return null;

  return (
    <footer className="site-footer">
      Academic prototype only — submitting a report does not dispatch real emergency help.
    </footer>
  );
}

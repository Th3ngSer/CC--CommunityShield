import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'CommunityShield',
  description: 'Academic flood incident coordination prototype for Cambodia',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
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
        <main>{children}</main>
        <footer>
          Academic prototype only — submitting a report does not dispatch real emergency help.
        </footer>
      </body>
    </html>
  );
}

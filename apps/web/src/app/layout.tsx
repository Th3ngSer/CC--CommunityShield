import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteFooter, SiteHeader } from '@/shared/components/site-chrome';
import './globals.css';

export const metadata: Metadata = {
  title: 'CommunityShield',
  description: 'Academic flood incident coordination prototype for Cambodia',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

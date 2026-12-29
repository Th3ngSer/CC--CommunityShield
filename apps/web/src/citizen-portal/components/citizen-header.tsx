'use client';

import { Bell } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useNotifications } from '../hooks/use-notifications';
import { useTranslation } from '../hooks/use-translation';
import { MENU_ITEMS } from '../lib/navigation';
import { LanguageToggle } from './language-toggle';

const NOTIFICATIONS = '/citizen/notifications';

export function CitizenHeader() {
  const pathname = usePathname();
  const { unreadCount } = useNotifications();
  const { t } = useTranslation();
  const page = MENU_ITEMS.find(({ href }) => pathname.startsWith(href));
  const title = pathname.startsWith(NOTIFICATIONS) ? 'Notifications' : page?.label;

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2.5 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:h-16 lg:px-8">
      <h1 className="m-0 min-w-0 max-w-none flex-1 truncate text-lg font-semibold leading-snug text-slate-900">
        {t(title ?? 'Citizen Portal')}
      </h1>
      <LanguageToggle />
      <Link
        href={NOTIFICATIONS}
        aria-label={t('{count} unread notifications', { count: unreadCount })}
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
            {unreadCount}
          </span>
        )}
      </Link>
    </header>
  );
}

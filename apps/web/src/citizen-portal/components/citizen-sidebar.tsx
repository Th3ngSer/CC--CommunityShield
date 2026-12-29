'use client';

import { Shield } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useTranslation } from '../hooks/use-translation';
import { MENU_ITEMS } from '../lib/navigation';

/** The menu on large screens. Smaller screens use the tab bar. */
export function CitizenSidebar() {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
      <Link
        href="/citizen/home"
        className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
          <Shield className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="font-semibold text-slate-900">CommunityShield</span>
      </Link>

      <nav aria-label={t('Citizen Portal')} className="block space-y-1 p-3">
        {MENU_ITEMS.map(({ href, label, icon: Icon, primary }) => {
          const active = pathname.startsWith(href);
          const idle = primary
            ? 'font-semibold text-red-700 hover:bg-red-50'
            : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900';
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                active ? 'bg-blue-50 font-semibold text-blue-800' : idle
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {t(label)}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

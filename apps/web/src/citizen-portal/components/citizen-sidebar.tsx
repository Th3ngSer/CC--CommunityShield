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
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-slate-200 bg-white lg:block">
      <Link href="/citizen/home" className="flex items-center gap-2.5 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-cyan-600 text-white">
          <Shield className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="font-bold text-slate-900">CommunityShield</span>
      </Link>

      <nav aria-label={t('Citizen Portal')} className="block space-y-1.5 p-3">
        {MENU_ITEMS.map(({ href, label, icon: Icon, primary }) => {
          const active = pathname.startsWith(href);
          const idle = primary
            ? 'bg-red-50 font-bold text-red-700 hover:bg-red-100'
            : 'font-medium text-slate-700 hover:bg-slate-50';
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base ${
                active ? 'bg-blue-600 font-bold text-white' : idle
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

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useTranslation } from '../hooks/use-translation';
import { MENU_ITEMS } from '../lib/navigation';

/** The menu on phones and tablets. Larger screens use the sidebar. */
export function CitizenTabBar() {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <nav
      aria-label={t('Citizen Portal')}
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 gap-0 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {MENU_ITEMS.map(({ href, label, icon: Icon, primary }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 px-1 py-2 text-center text-xs ${
              active ? 'font-semibold text-blue-800' : 'font-medium text-slate-600'
            }`}
          >
            <span
              className={`flex h-8 w-12 items-center justify-center rounded-lg ${
                primary ? 'bg-red-600 text-white' : active ? 'bg-blue-100' : ''
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}

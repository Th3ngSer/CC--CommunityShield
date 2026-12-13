'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Clock, MapPin, Menu, Search } from 'lucide-react';

const PAGE_ACTIONS_ID = 'admin-page-actions';

const noopSubscribe = () => () => {};

/** Renders a page's action buttons beside the page title in the admin header. */
export function AdminPageActions({ children }: { children: ReactNode }) {
  const target = useSyncExternalStore(
    noopSubscribe,
    () => document.getElementById(PAGE_ACTIONS_ID),
    () => null,
  );
  return target ? createPortal(children, target) : null;
}

interface AdminHeaderProps {
  adminName?: string;
  /** Reports awaiting verification, shown on the bell. */
  pendingCount?: number;
  onOpenMenu?: () => void;
}

// Longest prefix first so /admin/incidents/123 matches the detail entry.
const PAGE_META: { prefix: string; breadcrumb: string; title: string; subtitle: string }[] = [
  {
    prefix: '/admin/incidents/',
    breadcrumb: 'Incident Details',
    title: 'Incident Details',
    subtitle: 'Review the report, then verify or reject it.',
  },
  {
    prefix: '/admin/incidents',
    breadcrumb: 'Incident Management',
    title: 'Incident Management',
    subtitle:
      'Review, verify, prioritize, and coordinate emergency incidents reported across Cambodia.',
  },
  {
    prefix: '/admin/map',
    breadcrumb: 'Map Monitoring',
    title: 'Map Monitoring',
    subtitle: 'Live national view of incidents and flood risk across Cambodia.',
  },
  {
    prefix: '/admin/teams',
    breadcrumb: 'Response Teams',
    title: 'Response Teams',
    subtitle: 'Responder teams and their current assignments.',
  },
  {
    prefix: '/admin/reports',
    breadcrumb: 'Reports & Analytics',
    title: 'Reports & Analytics',
    subtitle: 'Incident trends and response performance.',
  },
  {
    prefix: '/admin/notifications',
    breadcrumb: 'Notifications',
    title: 'Notifications',
    subtitle: 'Alerts about new reports and status changes.',
  },
  {
    prefix: '/admin/settings',
    breadcrumb: 'Settings',
    title: 'Settings',
    subtitle: 'Account and system preferences.',
  },
  {
    prefix: '/admin/dashboard',
    breadcrumb: 'Dashboard',
    title: 'Emergency Control Center',
    subtitle: 'National flood risk map, incident status, and response progress.',
  },
];

function subscribeToClock(onChange: () => void) {
  const timer = setInterval(onChange, 30_000);
  return () => clearInterval(timer);
}

function formatNow() {
  const now = new Date();
  const date = now.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Phnom_Penh',
  });
  const time = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Phnom_Penh',
  });
  return `${date} · ${time} ICT`;
}

export function AdminHeader({
  adminName = 'Administrator',
  pendingCount = 0,
  onOpenMenu,
}: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [quickSearch, setQuickSearch] = useState('');
  // Empty on the server so the clock never causes a hydration mismatch.
  const now = useSyncExternalStore(subscribeToClock, formatNow, () => '');

  const meta =
    PAGE_META.find((page) => pathname.startsWith(page.prefix)) ?? PAGE_META[PAGE_META.length - 1]!;

  const initials =
    adminName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'AD';

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = quickSearch.trim();
    router.push(query ? `/admin/incidents?q=${encodeURIComponent(query)}` : '/admin/incidents');
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#1A2B45] bg-[#0C1628]/95 backdrop-blur">
        {/* Utility strip — h-16 matches the sidebar brand row */}
        <div className="flex h-16 items-center justify-between gap-2.5 px-4 sm:px-6">
          <div className="flex min-w-50 flex-1 items-center gap-2.5">
            {onOpenMenu && (
              <button
                type="button"
                onClick={onOpenMenu}
                className="rounded-lg border border-[#1D304D] bg-[#0F1D32] p-1.5 text-slate-300 hover:text-white lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
            )}

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-500/50 bg-red-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-red-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
              Live Monitoring
            </span>

            <form onSubmit={handleSearch} className="relative hidden max-w-xs flex-1 sm:block">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={quickSearch}
                onChange={(event) => setQuickSearch(event.target.value)}
                placeholder="Search province or ID..."
                aria-label="Search incidents"
                className="w-full rounded-lg border border-[#1D304D] bg-[#0F1D32] py-1 pl-8 pr-3 text-[12px] text-slate-200 placeholder:text-slate-500 focus:border-[#2589F5] focus:outline-none"
              />
            </form>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden items-center gap-1.5 font-mono text-[11px] text-slate-200 md:flex">
              <Clock className="h-3.5 w-3.5 text-[#3B9BFF]" />
              <span>{now}</span>
            </div>

            <div className="hidden items-center gap-1.5 rounded-lg border border-[#1D304D] bg-[#0F1D32] px-2.5 py-1 text-[11px] text-slate-300 lg:flex">
              <MapPin className="h-3.5 w-3.5 text-[#3B9BFF]" />
              <span>Phnom Penh</span>
            </div>

            <button
              type="button"
              onClick={() => router.push('/admin/notifications')}
              className="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#1D304D] bg-[#0F1D32] text-slate-300 hover:text-white"
              aria-label={
                pendingCount > 0 ? `Notifications, ${pendingCount} pending` : 'Notifications'
              }
            >
              <Bell className="h-3.5 w-3.5" />
              {pendingCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-[#0C1628]">
                  {pendingCount > 99 ? '99+' : pendingCount}
                </span>
              )}
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#2589F5]/40 bg-[#173663] text-[10px] font-bold text-white">
                {initials}
              </div>
              <div className="text-left">
                <div className="text-[11px] font-semibold leading-tight text-white">
                  {adminName}
                </div>
                <div className="text-[9px] leading-tight text-slate-400">Administrator</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Page title */}
      <div className="flex w-full flex-wrap items-end justify-between gap-3 px-4 pt-5 sm:px-6">
        <div className="min-w-0">
          <h1 className="m-0 max-w-none text-[22px] font-bold leading-tight tracking-tight text-white sm:text-[26px]">
            {meta.title}
          </h1>
          <p className="m-0 mt-1.5 max-w-3xl text-[13px] text-slate-400">{meta.subtitle}</p>
        </div>
        {/* Pages portal their action buttons in here (see AdminPageActions). */}
        <div id={PAGE_ACTIONS_ID} className="flex flex-wrap items-center gap-2 empty:hidden" />
      </div>
    </>
  );
}

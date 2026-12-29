'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';

import { initialsOf, useLogout } from '../hooks/use-current-admin';
import type { AdminUser } from '../types/types';

const itemClass =
  'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[12px] no-underline disabled:cursor-not-allowed disabled:opacity-50';

/** Header account button with account details and Logout (admin requirements §10.1). */
export function ProfileMenu({ admin }: { admin: AdminUser | null }) {
  const [open, setOpen] = useState(false);
  const { logOut, loggingOut } = useLogout();

  const name = admin?.displayName ?? 'Administrator';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        className="flex cursor-pointer items-center gap-2 rounded-lg border border-transparent py-0.5 pl-0.5 pr-1.5 hover:border-slate-200 hover:bg-slate-100"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#2589F5]/40 bg-blue-600 text-[10px] font-bold text-white">
          {initialsOf(name)}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-[11px] font-semibold leading-tight text-slate-900">
            {name}
          </span>
          <span className="block text-[9px] leading-tight text-slate-500">Administrator</span>
        </span>
        <ChevronDown
          className={`hidden h-3.5 w-3.5 text-slate-500 transition-transform sm:block ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close account menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div
            role="menu"
            className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
          >
            <div className="flex items-center gap-3 px-2.5 pb-3 pt-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2589F5]/40 bg-blue-600 text-[12px] font-bold text-white">
                {initialsOf(name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-slate-900">{name}</p>
                <p className="truncate text-[11px] text-slate-500">
                  {admin?.email ?? 'Loading account...'}
                </p>
              </div>
            </div>
            <div className="px-2.5 pb-2">
              <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                {admin?.role ?? 'ADMIN'}
              </span>
            </div>

            <div className="border-t border-slate-200 pt-1.5">
              <Link
                href="/admin/profile"
                role="menuitem"
                onClick={() => setOpen(false)}
                className={`${itemClass} text-slate-800 hover:bg-slate-100 hover:text-slate-900`}
              >
                <User className="h-3.5 w-3.5" />
                My Profile
              </Link>
              <Link
                href="/admin/settings"
                role="menuitem"
                onClick={() => setOpen(false)}
                className={`${itemClass} text-slate-800 hover:bg-slate-100 hover:text-slate-900`}
              >
                <Settings className="h-3.5 w-3.5" />
                Settings
              </Link>
            </div>

            <div className="mt-1.5 border-t border-slate-200 pt-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => void logOut()}
                disabled={loggingOut}
                className={`${itemClass} text-red-700 enabled:hover:bg-slate-100`}
              >
                <LogOut className="h-3.5 w-3.5" />
                {loggingOut ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

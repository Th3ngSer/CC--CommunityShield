'use client';

import Link from 'next/link';
import { CheckCircle2, KeyRound, LogOut, Settings, ShieldCheck, User } from 'lucide-react';

import { USE_MOCK } from '@/auth/api/auth-api';
import { initialsOf, useCurrentAdmin, useLogout } from '../hooks/use-current-admin';

const cardClass = 'rounded-xl border border-slate-200 bg-white';

// What the ADMIN role may do, from docs/admin-requirement.md §3.
const PERMISSIONS = [
  'View the dashboard and incident statistics',
  'View, search and filter all incident reports',
  'Verify or reject submitted reports',
  'Assign verified incidents to responder teams',
  'View incident locations on the map',
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function ProfileView() {
  const { admin, error } = useCurrentAdmin();
  const { logOut, loggingOut } = useLogout();

  if (error) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
        {error}
      </p>
    );
  }

  if (!admin) return <p className="text-[12px] text-slate-500">Loading account...</p>;

  const details = [
    { label: 'Display name', value: admin.displayName },
    { label: 'Email', value: admin.email },
    { label: 'Role', value: admin.role },
    { label: 'Account created', value: formatDate(admin.createdAt) },
    { label: 'User ID', value: admin.id, mono: true },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="min-w-0 space-y-4 lg:col-span-8">
        {/* Account */}
        <section className={`${cardClass} overflow-hidden`}>
          <div className="flex flex-wrap items-center gap-4 border-b border-slate-200 p-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#2589F5]/50 bg-blue-600 text-[18px] font-bold text-white">
              {initialsOf(admin.displayName)}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-[18px] font-bold text-slate-900">{admin.displayName}</h2>
              <p className="truncate text-[12px] text-slate-500">{admin.email}</p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {admin.role}
            </span>
          </div>

          <dl className="m-0 divide-y divide-slate-100">
            {details.map((row) => (
              <div
                key={row.label}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"
              >
                <dt className="text-[12px] text-slate-500">{row.label}</dt>
                <dd
                  className={`m-0 text-[12px] font-medium text-slate-800 ${
                    row.mono ? 'font-mono' : ''
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          {USE_MOCK && (
            <p className="border-t border-slate-200 px-5 py-3 text-[11px] text-amber-700">
              Demo account: sign-in is mocked, so these details are not from the API.
            </p>
          )}
        </section>

        {/* Permissions */}
        <section className={`${cardClass} space-y-3 p-5`}>
          <div>
            <h3 className="text-[14px] font-bold text-slate-900">Access</h3>
            <p className="text-[12px] text-slate-500">
              What the administrator role allows. The API checks this on every action.
            </p>
          </div>
          <ul className="m-0 list-none space-y-2 p-0">
            {PERMISSIONS.map((permission) => (
              <li key={permission} className="flex items-start gap-2 text-[12px] text-slate-800">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                {permission}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="min-w-0 space-y-4 lg:col-span-4">
        {/* Account management */}
        <section className={`${cardClass} space-y-3 p-5`}>
          <h3 className="flex items-center gap-2 text-[14px] font-bold text-slate-900">
            <KeyRound className="h-4 w-4 text-blue-600" />
            Account Management
          </h3>
          <p className="text-[12px] text-slate-500">
            Admin accounts are created and changed through the system setup process. There is no
            public admin registration, and name, email or password changes are not available in the
            portal yet.
          </p>
        </section>

        {/* Shortcuts and session */}
        <section className={`${cardClass} space-y-2 p-5`}>
          <h3 className="mb-1 flex items-center gap-2 text-[14px] font-bold text-slate-900">
            <User className="h-4 w-4 text-blue-600" />
            Session
          </h3>
          <Link
            href="/admin/settings"
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] font-medium text-slate-800 no-underline hover:bg-slate-100 hover:text-slate-900"
          >
            <Settings className="h-3.5 w-3.5" />
            Display preferences
          </Link>
          <button
            type="button"
            onClick={() => void logOut()}
            disabled={loggingOut}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-semibold text-red-700 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </section>
      </div>
    </div>
  );
}

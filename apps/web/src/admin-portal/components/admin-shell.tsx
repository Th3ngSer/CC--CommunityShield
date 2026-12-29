'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { AdminHeader } from './admin-header';
import { AdminSidebar } from './admin-sidebar';
import { fetchIncidents } from '../api/api';
import { enabledNotificationStatuses, useAdminSettings } from '../hooks/use-admin-settings';
import { useCurrentAdmin } from '../hooks/use-current-admin';
import { countUnread, notificationReads } from '../lib/notification-reads';
import type { AdminIncident } from '../types/types';

interface AdminShellProps {
  children: ReactNode;
}

// Unread notifications, shown as the badges. Incidents are refetched on
// navigation so a status change on one page updates it; read state updates
// immediately when the Notifications page marks items read.
function useUnreadCount() {
  const pathname = usePathname();
  const [incidents, setIncidents] = useState<AdminIncident[]>([]);
  const readIds = notificationReads.useValue();
  const settings = useAdminSettings();

  useEffect(() => {
    let cancelled = false;
    fetchIncidents()
      .then((incidents) => {
        if (!cancelled) setIncidents(incidents);
      })
      .catch(() => {
        // The badge is non-essential; pages surface their own load errors.
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Topics switched off in Settings never count towards the badge.
  const enabled = enabledNotificationStatuses(settings);
  return countUnread(
    incidents.filter((incident) => enabled.has(incident.status)),
    readIds,
  );
}

export function AdminShell({ children }: AdminShellProps) {
  const { admin } = useCurrentAdmin();
  const adminName = admin?.displayName ?? 'Administrator';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const unreadCount = useUnreadCount();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="sticky top-0 hidden h-dvh shrink-0 lg:block">
        <AdminSidebar adminName={adminName} unreadCount={unreadCount} />
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 cursor-default bg-slate-900/40"
          />
          <div className="relative z-10 h-dvh">
            <AdminSidebar
              adminName={adminName}
              unreadCount={unreadCount}
              onClose={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AdminHeader
          admin={admin}
          unreadCount={unreadCount}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <div className="mx-auto w-full max-w-360 flex-1 px-4 py-5 sm:px-6">{children}</div>

        <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-2.5 text-[11px] text-slate-500 sm:px-6">
          <span>
            CommunityShield Admin Control Center • Academic prototype, not an official emergency
            service.
          </span>
          <span className="text-slate-600">CS-ADMIN</span>
        </div>
      </div>
    </div>
  );
}

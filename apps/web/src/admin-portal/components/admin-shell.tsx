'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { AdminHeader } from './admin-header';
import { AdminSidebar } from './admin-sidebar';
import { fetchIncidents } from '../api/api';

interface AdminShellProps {
  adminName?: string;
  children: ReactNode;
}

// Reports waiting for an admin decision, shown as the notification badges.
// Refetched on navigation so verifying or rejecting on one page updates it.
function usePendingCount() {
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchIncidents()
      .then((incidents) => {
        if (!cancelled) {
          setCount(incidents.filter((incident) => incident.status === 'SUBMITTED').length);
        }
      })
      .catch(() => {
        // The badge is non-essential; pages surface their own load errors.
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return count;
}

export function AdminShell({ adminName = 'Administrator', children }: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pendingCount = usePendingCount();

  return (
    <div className="flex min-h-screen bg-[#070E1A] text-slate-100">
      <aside className="sticky top-0 hidden h-dvh shrink-0 lg:block">
        <AdminSidebar adminName={adminName} pendingCount={pendingCount} />
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 cursor-default bg-black/65"
          />
          <div className="relative z-10 h-dvh">
            <AdminSidebar
              adminName={adminName}
              pendingCount={pendingCount}
              onClose={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AdminHeader
          adminName={adminName}
          pendingCount={pendingCount}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />

        <div className="w-full flex-1 px-4 py-5 sm:px-6">{children}</div>

        <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-[#1A2B45] px-4 py-2.5 text-[11px] text-slate-500 sm:px-6">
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

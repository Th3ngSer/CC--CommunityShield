'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Bell,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  OctagonAlert,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';

import { initialsOf, useLogout } from '../hooks/use-current-admin';

const navigationItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Incident Management', href: '/admin/incidents', icon: OctagonAlert },
  { label: 'Map Monitoring', href: '/admin/map', icon: MapIcon },
  { label: 'Response Teams', href: '/admin/teams', icon: Users },
  { label: 'Reports & Analytics', href: '/admin/reports', icon: BarChart3 },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

interface AdminSidebarProps {
  adminName?: string;
  /** Unread notifications, shown on the Notifications item. */
  unreadCount?: number;
  onClose?: () => void;
}

export function AdminSidebar({
  adminName = 'Administrator',
  unreadCount = 0,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { logOut, loggingOut } = useLogout();
  const initials = initialsOf(adminName);

  return (
    <div className="flex h-full w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
      {/* Brand */}
      {/* h-16 matches the header utility strip so their borders line up */}
      <div className="mb-3 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Shield className="h-5.5 w-5.5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[16px] font-bold leading-tight tracking-wide text-slate-900">
              CommunityShield
            </div>
            <div className="truncate text-[12px] leading-tight text-slate-500">Command Center</div>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-500 hover:text-slate-900 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      {/* min-h-0 lets the menu shrink and scroll so the footer always stays on screen. */}
      <nav className="block min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-[12.5px] font-medium no-underline transition-colors ${
                active
                  ? 'border-blue-200 bg-blue-50 font-semibold text-blue-700'
                  : 'border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-600' : 'text-slate-500'}`} />
              <span className="flex-1 truncate">{item.label}</span>
              {item.href === '/admin/notifications' && unreadCount > 0 && (
                <span
                  className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white"
                  aria-label={`${unreadCount} unread`}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Skyline divider + admin user footer */}
      <div className="shrink-0">
        <svg
          viewBox="0 0 200 48"
          className="h-12 w-full px-4 text-slate-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          aria-hidden="true"
        >
          <path d="M0 46 H200" />
          <path d="M12 46 V34 H22 V46 M28 46 V26 H36 V46 M42 46 V30 L48 24 L54 30 V46 M62 46 V18 H72 V46 M80 46 V10 L88 3 L96 10 V46 M104 46 V22 H114 V46 M122 46 V28 L128 20 L134 28 V46 M142 46 V16 H150 V46 M158 46 V32 H168 V46 M174 46 V24 H182 V46" />
        </svg>

        <div className="border-t border-slate-200 px-2 py-2">
          <Link
            href="/admin/profile"
            onClick={onClose}
            aria-label={`My profile: ${adminName}`}
            aria-current={pathname === '/admin/profile' ? 'page' : undefined}
            className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 no-underline transition-colors hover:bg-slate-100 ${
              pathname === '/admin/profile' ? 'bg-blue-50' : ''
            }`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[12px] font-semibold leading-tight text-slate-900">
                {adminName}
              </div>
              <div className="truncate text-[10.5px] leading-tight text-slate-500">
                Administrator
              </div>
            </div>
            <ChevronRight className="ml-auto h-3.5 w-3.5 shrink-0 text-slate-400" />
          </Link>
        </div>

        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={() => void logOut()}
            disabled={loggingOut}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

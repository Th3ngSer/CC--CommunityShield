import {
  Activity,
  Bell,
  CalendarClock,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  Shield,
  Users,
  X,
} from 'lucide-react';
import {useState, type ReactNode} from 'react';
import type {NavSection, TeamProfile} from '../types/responder';

interface ResponderShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onSwitchToAdmin?: () => void;
  onSwitchToCitizen?: () => void;
  team: TeamProfile;
  assignmentCount: number;
  unreadNotifications: number;
  children: ReactNode;
}

const SECTION_META: Record<
  NavSection,
  {breadcrumb: string; title: string; subtitle: string}
> = {
  overview: {
    breadcrumb: 'Overview',
    title: 'Response Team Dashboard',
    subtitle:
      'Live field dispatch telemetry, active emergency assignments, and response operations.',
  },
  assignments: {
    breadcrumb: 'My Assignments',
    title: 'My Assignments',
    subtitle:
      'Review, acknowledge, and coordinate incident dispatches assigned to TEAM-04.',
  },
  map: {
    breadcrumb: 'Map Monitoring',
    title: 'Map Monitoring',
    subtitle:
      'Monitor active flood zones, priority corridors, rescue routes, and unit telemetry.',
  },
  progress: {
    breadcrumb: 'Response Progress',
    title: 'Response Progress',
    subtitle:
      'Track field operational milestones, stage transitions, and verification checklists.',
  },
  reports: {
    breadcrumb: 'Resolution Reports',
    title: 'Resolution Reports',
    subtitle:
      'Submit post-incident resolution logs, evacuation counts, and review status records.',
  },
  notifications: {
    breadcrumb: 'Notifications',
    title: 'Notifications',
    subtitle:
      'Manage real-time dispatch alerts, hydrology gauge warnings, and command updates.',
  },
  team: {
    breadcrumb: 'Team Profile',
    title: 'Team Profile',
    subtitle:
      'Manage squad roster, duty availability, assigned vehicles, and radio telemetry.',
  },
};

export function ResponderShell({
  activeSection,
  onNavigate,
  onSwitchToAdmin,
  onSwitchToCitizen,
  team,
  assignmentCount,
  unreadNotifications,
  children,
}: ResponderShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutToast, setLogoutToast] = useState(false);

  const meta = SECTION_META[activeSection];

  const navItems: {
    id: NavSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    badgeTone?: 'blue' | 'red';
  }[] = [
    {id: 'overview', label: 'Overview', icon: LayoutDashboard},
    {
      id: 'assignments',
      label: 'My Assignments',
      icon: ClipboardList,
      badge: assignmentCount,
      badgeTone: 'blue',
    },
    {id: 'map', label: 'Map Monitoring', icon: MapIcon},
    {id: 'progress', label: 'Response Progress', icon: Activity},
    {id: 'reports', label: 'Resolution Reports', icon: FileCheck2},
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
      badgeTone: 'red',
    },
    {id: 'team', label: 'Team Profile', icon: Users},
  ];

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1526] border-r border-[#1A2B45] w-[228px] shrink-0">
      {/* Brand header */}
      <div className="px-4 py-4 border-b border-[#1A2B45] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#15315B] border border-[#2589F5]/40 flex items-center justify-center text-[#3B9BFF]">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[13px] font-bold tracking-wide text-white leading-tight">
              S.A.F.E.R.
            </div>
            <div className="text-[11px] text-slate-400 leading-tight">
              Responder Portal
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white p-1"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#132B4D] text-white border border-[#2589F5]/45 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-[#101F36] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#3B9BFF]' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && (
                <span
                  className={`ml-2 px-1.5 py-0.5 min-w-[20px] text-center rounded-full text-[10px] font-semibold ${
                    item.badgeTone === 'red'
                      ? 'bg-red-500 text-white'
                      : 'bg-[#1D7DFA]/20 text-[#60A5FA] border border-[#1D7DFA]/40'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom team badge + Logout */}
      <div className="p-3 border-t border-[#1A2B45] space-y-2">
        <button
          type="button"
          onClick={() => handleSelect('team')}
          className="w-full text-left p-2.5 rounded-lg bg-[#0E1A2E] border border-[#1D304D] hover:border-[#2589F5]/50 transition-colors flex items-center gap-2.5 cursor-pointer"
        >
          <div className="relative w-8 h-8 rounded-full bg-[#152D4F] border border-[#2589F5]/40 flex items-center justify-center text-[11px] font-bold text-[#60A5FA] shrink-0">
            T4
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#0E1A2E]" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#60A5FA] leading-tight">
              {team.id}
            </div>
            <div className="text-[12px] font-medium text-slate-200 truncate leading-tight">
              {team.name}
            </div>
            <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              {team.availability === 'Off-Duty' ? 'Off-Duty' : 'Online'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setLogoutToast(true);
            setTimeout(() => setLogoutToast(false), 3000);
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-[#1D304D] bg-[#0C1728] hover:bg-[#13233D] text-slate-300 hover:text-white text-[12px] font-medium transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
        {logoutToast && (
          <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded px-2 py-1 text-center">
            Active shift locked — complete or hand over dispatch before sign-out.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070E1A] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-[#0A1424]/95 backdrop-blur border-b border-[#1A2B45] px-4 sm:px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden mt-1 p-1.5 rounded-lg border border-[#1D304D] bg-[#0F1D32] text-slate-300 hover:text-white"
                aria-label="Open navigation"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                  <span>Portal</span>
                  <span>/</span>
                  <span className="text-[#60A5FA]">{meta.breadcrumb}</span>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 mt-0.5">
                  <h1 className="text-[17px] sm:text-[18px] font-bold text-white tracking-tight">
                    {meta.title}
                  </h1>
                  <p className="text-[12px] text-slate-400 truncate max-w-2xl">
                    {meta.subtitle}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F1D32] border border-[#1D304D] text-[11px] font-medium text-slate-300">
                <CalendarClock className="w-3.5 h-3.5 text-[#3B9BFF]" />
                <span>Dec 11, 2026 • 08:25 AM</span>
              </div>

              <button
                type="button"
                onClick={() => handleSelect('notifications')}
                className="relative p-2 rounded-lg bg-[#0F1D32] border border-[#1D304D] hover:border-[#2589F5]/50 text-slate-300 hover:text-white transition-colors cursor-pointer"
                aria-label="Open notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSelect('team')}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-lg bg-[#0F1D32] border border-[#1D304D] hover:border-[#2589F5]/50 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#173663] border border-[#2589F5]/40 flex items-center justify-center text-[11px] font-bold text-white">
                  SS
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-[12px] font-semibold text-white leading-tight">
                    {team.leader}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight">
                    Team Leader • {team.id}
                  </div>
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 py-5 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Operational SOP Footer */}
        <footer className="border-t border-[#1A2B45] px-4 sm:px-6 py-2.5 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2 max-w-[1440px] w-full mx-auto">
          <span>
            Standard Operating Procedure: Maintain live telemetry, report status
            transitions promptly, and submit post-incident resolution logs within
            2 hours of completion.
          </span>
          <div className="flex items-center gap-3">
            <span className="text-slate-600">Community Shield • {team.id}</span>
            {onSwitchToCitizen && (
              <button
                type="button"
                onClick={onSwitchToCitizen}
                className="text-slate-400 hover:text-[#60A5FA] transition-colors cursor-pointer"
              >
                Citizen Portal →
              </button>
            )}
            {onSwitchToAdmin && (
              <button
                type="button"
                onClick={onSwitchToAdmin}
                className="text-slate-400 hover:text-[#60A5FA] transition-colors cursor-pointer"
              >
                Admin Console →
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

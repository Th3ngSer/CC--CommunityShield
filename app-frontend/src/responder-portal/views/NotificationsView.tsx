import {
  AlertCircle,
  AlertTriangle,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Info,
  Navigation,
  Wrench,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {
  NavSection,
  NotificationPreferences,
  PortalNotification,
} from '../types/responder';

interface NotificationsViewProps {
  notifications: PortalNotification[];
  preferences: NotificationPreferences;
  onMarkRead: (id: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onUpdatePreferences: (
    prefs: Partial<NotificationPreferences>,
  ) => Promise<void>;
  onNavigate: (section: NavSection, incidentId?: string) => void;
}

export function NotificationsView({
  notifications,
  preferences,
  onMarkRead,
  onMarkAllRead,
  onUpdatePreferences,
  onNavigate,
}: NotificationsViewProps) {
  const [filter, setFilter] = useState<'all' | 'critical' | 'dispatch' | 'team'>(
    'all',
  );
  const [selectedId, setSelectedId] = useState<string>(
    notifications[0]?.id ?? '',
  );

  const criticalCount = notifications.filter(
    (n) => n.severity === 'critical',
  ).length;
  const dispatchCount = notifications.filter(
    (n) =>
      n.category === 'Critical Dispatch' ||
      n.category === 'Alert / Surge' ||
      n.category === 'Route Advisory',
  ).length;
  const teamCount = notifications.length - dispatchCount;

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'critical') return n.severity === 'critical';
      if (filter === 'dispatch') {
        return (
          n.category === 'Critical Dispatch' ||
          n.category === 'Alert / Surge' ||
          n.category === 'Route Advisory'
        );
      }
      if (filter === 'team') {
        return (
          n.category === 'System' ||
          n.category === 'Verified' ||
          n.category === 'Equipment'
        );
      }
      return true;
    });
  }, [notifications, filter]);

  const selected =
    filtered.find((n) => n.id === selectedId) ?? filtered[0] ?? notifications[0];

  const getIcon = (n: PortalNotification) => {
    if (n.severity === 'critical') {
      return <AlertCircle className="w-4 h-4 text-red-400" />;
    }
    if (n.severity === 'warning') {
      return <AlertTriangle className="w-4 h-4 text-amber-400" />;
    }
    if (n.severity === 'success') {
      return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    }
    if (n.category === 'Equipment') {
      return <Wrench className="w-4 h-4 text-slate-300" />;
    }
    if (n.category === 'Route Advisory') {
      return <Navigation className="w-4 h-4 text-[#3B9BFF]" />;
    }
    return <Info className="w-4 h-4 text-[#3B9BFF]" />;
  };

  const getBadgeClass = (n: PortalNotification) => {
    if (n.severity === 'critical') {
      return 'bg-red-500/15 text-red-400 border-red-500/35';
    }
    if (n.severity === 'warning') {
      return 'bg-amber-500/15 text-amber-400 border-amber-500/35';
    }
    if (n.severity === 'success') {
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35';
    }
    return 'bg-blue-500/15 text-blue-400 border-blue-500/35';
  };

  return (
    <div className="space-y-4">
      {/* Top Filter Pills + Mark All Read */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              {id: 'all', label: `All (${notifications.length})`},
              {id: 'critical', label: `Critical (${criticalCount})`},
              {id: 'dispatch', label: `Dispatch (${dispatchCount})`},
              {id: 'team', label: `Team Updates (${teamCount})`},
            ] as const
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilter(pill.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                filter === pill.id
                  ? 'bg-[#1D7DFA] border-[#2589F5] text-white'
                  : 'bg-[#0F1D32] border-[#1D304D] text-slate-300 hover:text-white'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onMarkAllRead()}
          className="px-3 py-1.5 rounded-lg bg-[#0F1D32] hover:bg-[#152845] border border-[#1D304D] text-slate-200 text-[12px] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCheck className="w-3.5 h-3.5 text-[#3B9BFF]" />
          Mark All as Read
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Dispatch & Alert Feed */}
        <div className="xl:col-span-7 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold text-white">
              Dispatch & Alert Feed
            </h2>
            <span className="text-[11px] text-slate-400">
              {filtered.length} alerts
            </span>
          </div>

          <div className="space-y-2.5">
            {filtered.map((n) => {
              const active = selected?.id === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(n.id);
                    if (n.unread) {
                      void onMarkRead(n.id);
                    }
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-[#122645] border-[#2589F5]'
                      : 'bg-[#0A1424] border-[#1A2B45] hover:border-[#29456E]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#112036] border border-[#1D304D] flex items-center justify-center shrink-0 mt-0.5">
                      {getIcon(n)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getBadgeClass(n)}`}
                        >
                          {n.category}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {n.timestamp}
                        </span>
                      </div>
                      <div className="text-[13px] font-semibold text-white leading-snug">
                        {n.title}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {n.summary}
                      </div>
                    </div>
                  </div>
                  {n.unread && (
                    <span
                      className="w-2 h-2 rounded-full bg-[#2589F5] shrink-0 mt-1.5"
                      title="Unread"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Alert Details + Alert Channel Preferences */}
        <div className="xl:col-span-5 space-y-4">
          {selected && (
            <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getBadgeClass(selected)}`}
                >
                  {selected.category}
                </span>
                <span className="text-[11px] text-slate-400">
                  {selected.timestamp}
                </span>
              </div>

              <div>
                <h3 className="text-[15px] font-bold text-white leading-snug">
                  {selected.title}
                </h3>
                <p className="text-[12px] text-slate-300 mt-2 leading-relaxed">
                  {selected.fullMessage}
                </p>
              </div>

              <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-3 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Target Zone
                  </div>
                  <div className="text-[12px] font-semibold text-white mt-0.5">
                    {selected.targetZone}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Assigned Unit
                  </div>
                  <div className="text-[12px] font-semibold text-[#60A5FA] mt-0.5">
                    {selected.assignedUnit}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {selected.incidentId && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('assignments', selected.incidentId)
                    }
                    className="flex-1 py-2 px-3 rounded-lg bg-[#1D7DFA] hover:bg-[#166FE0] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    Open Assignment
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onMarkRead(selected.id)}
                  className="px-3 py-2 rounded-lg bg-[#0B1627] hover:bg-[#13243E] border border-[#1D304D] text-slate-200 text-[12px] font-medium cursor-pointer"
                >
                  Acknowledge
                </button>
              </div>
            </div>
          )}

          {/* Alert Channel Preferences */}
          <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 space-y-3">
            <h3 className="text-[14px] font-bold text-white flex items-center gap-2">
              <BellRing className="w-4 h-4 text-[#3B9BFF]" />
              Alert Channel Preferences
            </h3>

            {[
              {
                key: 'criticalPush' as const,
                label: 'Critical Dispatch Push Alerts',
              },
              {
                key: 'riverGaugeSms' as const,
                label: 'River Gauge Threshold SMS',
              },
              {
                key: 'allClearUpdates' as const,
                label: 'All-Clear & Resolution Notifications',
              },
            ].map((pref) => {
              const enabled = preferences[pref.key];
              return (
                <button
                  key={pref.key}
                  type="button"
                  onClick={() => onUpdatePreferences({[pref.key]: !enabled})}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg bg-[#0A1424] border border-[#1A2B45] hover:border-[#2589F5]/40 text-left cursor-pointer"
                >
                  <span className="text-[12px] text-slate-200">
                    {pref.label}
                  </span>
                  <span
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                      enabled ? 'bg-[#1D7DFA] justify-end' : 'bg-slate-700 justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AlertTriangle, Bell, CheckCheck, ChevronDown, Clock, Search } from 'lucide-react';

import { AdminPageActions } from '../components/admin-header';
import { formatReportedAt } from '../components/incident-table';
import { PriorityBadge, StatusBadge } from '../components/status-badge';
import { StatCard } from '../components/stat-card';
import { enabledNotificationStatuses, useAdminSettings } from '../hooks/use-admin-settings';
import { useIncidents } from '../hooks/use-incidents';
import { noticeId, notificationReads } from '../lib/notification-reads';
import type { AdminIncident, IncidentPriority } from '../types/types';

type NoticeKind = 'ACTION' | 'UPDATE' | 'CLOSED';

interface Notice {
  /** Changes when the incident's status changes, so a new status shows as unread. */
  id: string;
  incident: AdminIncident;
  kind: NoticeKind;
  title: string;
  message: string;
}

const KIND_LABELS: Record<NoticeKind, string> = {
  ACTION: 'Needs action',
  UPDATE: 'Response update',
  CLOSED: 'Closed',
};

// The mock and the API have no status history yet, so each incident yields
// one notice describing its current status.
function toNotice(incident: AdminIncident): Notice {
  const team = incident.assignedTeam ?? 'A responder team';
  const place = incident.province || incident.location;
  const base = { id: noticeId(incident), incident };

  switch (incident.status) {
    case 'SUBMITTED':
      return {
        ...base,
        kind: 'ACTION',
        title: `New report: ${incident.title}`,
        message: `${incident.reporterName} reported an incident in ${place}. Verify or reject it.`,
      };
    case 'VERIFIED':
      return {
        ...base,
        kind: 'ACTION',
        title: `Awaiting assignment: ${incident.title}`,
        message: `Verified report in ${place} needs a responder team.`,
      };
    case 'ASSIGNED':
      return {
        ...base,
        kind: 'UPDATE',
        title: `Dispatched: ${incident.title}`,
        message: `${team} was assigned and has not started yet.`,
      };
    case 'IN_PROGRESS':
      return {
        ...base,
        kind: 'UPDATE',
        title: `In progress: ${incident.title}`,
        message: `${team} is responding in ${place}.`,
      };
    case 'RESOLVED':
      return {
        ...base,
        kind: 'CLOSED',
        title: `Resolved: ${incident.title}`,
        message: `${team} resolved the incident in ${place}.`,
      };
    case 'REJECTED':
      return {
        ...base,
        kind: 'CLOSED',
        title: `Rejected: ${incident.title}`,
        message: incident.rejectionReason ?? 'The report was rejected.',
      };
  }
}

const actionButtonClass =
  'flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-medium text-emerald-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50';

const selectClass =
  'cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-[12px] text-slate-800 focus:border-[#2589F5] focus:outline-none';

export function NotificationsView() {
  const { incidents, loading, error } = useIncidents();
  const readIds = notificationReads.useValue();
  const settings = useAdminSettings();

  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'ALL' | NoticeKind>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | IncidentPriority>('ALL');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const enabled = enabledNotificationStatuses(settings);
  const hiddenCount = incidents.filter((incident) => !enabled.has(incident.status)).length;

  const notices = useMemo(
    () =>
      incidents
        .filter((incident) => enabledNotificationStatuses(settings).has(incident.status))
        .map(toNotice)
        .sort(
          (a, b) =>
            new Date(b.incident.reportedAt).getTime() - new Date(a.incident.reportedAt).getTime(),
        ),
    [incidents, settings],
  );

  const read = new Set(readIds);
  const isUnread = (notice: Notice) => !read.has(notice.id);
  const unreadCount = notices.filter(isUnread).length;

  const markRead = (ids: string[]) => notificationReads.write([...new Set([...readIds, ...ids])]);

  const query = search.trim().toLowerCase();
  const filtered = notices.filter(
    (notice) =>
      (!query ||
        notice.title.toLowerCase().includes(query) ||
        notice.message.toLowerCase().includes(query) ||
        notice.incident.id.toLowerCase().includes(query)) &&
      (kindFilter === 'ALL' || notice.kind === kindFilter) &&
      (priorityFilter === 'ALL' || notice.incident.priority === priorityFilter) &&
      (!unreadOnly || isUnread(notice)),
  );

  return (
    <div className="space-y-4">
      <AdminPageActions>
        <button
          type="button"
          onClick={() => markRead(notices.map((notice) => notice.id))}
          disabled={unreadCount === 0}
          className={actionButtonClass}
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark all read
        </button>
      </AdminPageActions>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Notifications" value={notices.length} icon={Bell} />
        <StatCard label="Unread" value={unreadCount} icon={Bell} tone="blue" />
        <StatCard
          label="Needs Action"
          value={notices.filter((notice) => notice.kind === 'ACTION').length}
          icon={Clock}
          tone="amber"
          note="Pending verification or assignment"
        />
        <StatCard
          label="Critical Open"
          value={
            notices.filter(
              (notice) => notice.incident.priority === 'CRITICAL' && notice.kind !== 'CLOSED',
            ).length
          }
          icon={AlertTriangle}
          tone="red"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
        <div className="relative min-w-50 flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search notifications or incident ID..."
            aria-label="Search notifications"
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-[12px] text-slate-900 placeholder:text-slate-400 focus:border-[#2589F5] focus:outline-none"
          />
        </div>
        <div className="relative">
          <select
            value={kindFilter}
            onChange={(event) => setKindFilter(event.target.value as 'ALL' | NoticeKind)}
            aria-label="Notification type"
            className={selectClass}
          >
            <option value="ALL">All types</option>
            {(Object.keys(KIND_LABELS) as NoticeKind[]).map((kind) => (
              <option key={kind} value={kind}>
                {KIND_LABELS[kind]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        </div>
        <div className="relative">
          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value as 'ALL' | IncidentPriority)}
            aria-label="Priority"
            className={selectClass}
          >
            <option value="ALL">All priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        </div>
        <label className="flex cursor-pointer select-none items-center gap-2 px-1 text-[12px] text-slate-700">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(event) => setUnreadOnly(event.target.checked)}
            className="accent-[#1D7DFA]"
          />
          Unread only
        </label>
      </div>

      {/* Feed */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[15px] font-bold text-slate-900">Alert Feed</h3>
          <span className="text-[11px] text-slate-500">
            {filtered.length} notifications
            {hiddenCount > 0 && (
              <>
                {' '}
                · {hiddenCount} hidden by{' '}
                <Link href="/admin/settings" className="text-blue-600 hover:underline">
                  notification settings
                </Link>
              </>
            )}
          </span>
        </div>

        <ul className="m-0 list-none space-y-2 p-0">
          {filtered.map((notice) => {
            const unread = isUnread(notice);
            return (
              <li key={notice.id}>
                <Link
                  href={`/admin/incidents/${notice.incident.id}`}
                  onClick={() => markRead([notice.id])}
                  className={`flex flex-wrap items-start justify-between gap-3 rounded-lg border px-3.5 py-3 no-underline transition-colors hover:border-[#2589F5]/45 ${
                    unread ? 'border-[#2589F5]/30 bg-blue-50' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="flex items-center gap-2 text-[12.5px] font-semibold text-slate-900">
                      {unread && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-[#2589F5]"
                          aria-label="Unread"
                        />
                      )}
                      <span className="truncate">{notice.title}</span>
                    </p>
                    <p className="text-[11.5px] text-slate-500">{notice.message}</p>
                    <p className="text-[10.5px] text-slate-500">
                      {notice.incident.id} · {KIND_LABELS[notice.kind]} · Reported{' '}
                      {formatReportedAt(notice.incident.reportedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <PriorityBadge priority={notice.incident.priority} />
                    <StatusBadge status={notice.incident.status} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        {loading && (
          <p className="p-6 text-center text-[12px] text-slate-500">Loading notifications...</p>
        )}
        {!loading && filtered.length === 0 && (
          <p className="p-6 text-center text-[12px] text-slate-500">No notifications match.</p>
        )}
      </section>
    </div>
  );
}

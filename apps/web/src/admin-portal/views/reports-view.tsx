'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  TrendingUp,
} from 'lucide-react';

import { AdminPageActions } from '../components/admin-header';
import { CambodiaNationalMap } from '../components/cambodia-national-map';
import { PriorityBadge, StatusBadge, statusLabel } from '../components/status-badge';
import { StatCard } from '../components/stat-card';
import { useIncidents } from '../hooks/use-incidents';
import { exportIncidentsCsv } from '../lib/export-csv';
import type { AdminIncident, IncidentPriority, IncidentStatus } from '../types/types';

const DAY_MS = 24 * 60 * 60 * 1000;

const WINDOWS = [
  { id: '7', label: 'Last 7 days', days: 7 },
  { id: '30', label: 'Last 30 days', days: 30 },
  { id: '90', label: 'Last 90 days', days: 90 },
  { id: 'all', label: 'All time', days: null },
] as const;

type WindowId = (typeof WINDOWS)[number]['id'];

const STATUS_ORDER: IncidentStatus[] = [
  'SUBMITTED',
  'VERIFIED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'REJECTED',
];

const PRIORITIES: { id: IncidentPriority; label: string; className: string }[] = [
  { id: 'CRITICAL', label: 'Critical', className: 'border-red-200 text-red-700' },
  { id: 'HIGH', label: 'High', className: 'border-amber-200 text-amber-700' },
  { id: 'MEDIUM', label: 'Medium', className: 'border-blue-200 text-blue-600' },
  { id: 'LOW', label: 'Low', className: 'border-emerald-200 text-emerald-700' },
];

const cardClass = 'rounded-xl border border-slate-200 bg-white';

const actionButtonClass =
  'flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-medium text-slate-800 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50';

function countBy<T>(items: T[], key: (item: T) => string) {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

// Up to 10 equal buckets between the window start and now.
function buildTrend(incidents: AdminIncident[], days: number | null, now: number) {
  const times = incidents.map((incident) => new Date(incident.reportedAt).getTime());
  const start = days === null ? Math.min(now, ...times) - DAY_MS : now - days * DAY_MS;
  const span = Math.max(DAY_MS, now - start);
  const buckets = Math.min(10, Math.max(1, Math.ceil(span / DAY_MS)));
  const size = span / buckets;

  const counts = new Array<number>(buckets).fill(0);
  for (const time of times) {
    const index = Math.min(buckets - 1, Math.floor((time - start) / size));
    if (index >= 0) counts[index] = (counts[index] ?? 0) + 1;
  }

  return counts.map((count, index) => ({
    count,
    label: new Date(start + index * size).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
  }));
}

function BarList({
  rows,
  total,
  barClass = 'bg-[#2589F5]',
}: {
  rows: { label: string; count: number }[];
  total: number;
  barClass?: string;
}) {
  if (rows.length === 0) return <p className="text-[12px] text-slate-500">No data.</p>;

  return (
    <div className="space-y-2.5">
      {rows.map((row) => (
        <div key={row.label} className="space-y-1">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-slate-800">{row.label}</span>
            <span className="font-mono text-slate-700">
              {row.count}{' '}
              <span className="text-slate-500">({Math.round((row.count / total) * 100)}%)</span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-50">
            <div
              className={`h-full rounded-full ${barClass}`}
              style={{ width: `${(row.count / total) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className="cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-[12px] text-slate-800 focus:border-[#2589F5] focus:outline-none"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
    </div>
  );
}

export function ReportsView() {
  const { incidents, loading, error } = useIncidents();
  const [now] = useState(() => Date.now());
  const [windowId, setWindowId] = useState<WindowId>('all');
  const [province, setProvince] = useState('All');

  const windowDays = WINDOWS.find((option) => option.id === windowId)?.days ?? null;

  const provinces = useMemo(
    () =>
      [...new Set(incidents.map((incident) => incident.province).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [incidents],
  );

  const filtered = useMemo(
    () =>
      incidents.filter((incident) => {
        const age = now - new Date(incident.reportedAt).getTime();
        return (
          (windowDays === null || age <= windowDays * DAY_MS) &&
          (province === 'All' || incident.province === province)
        );
      }),
    [incidents, now, windowDays, province],
  );

  const total = filtered.length;
  const count = (status: IncidentStatus) =>
    filtered.filter((incident) => incident.status === status).length;
  const resolved = count('RESOLVED');
  const rejected = count('REJECTED');
  const activeCritical = filtered.filter(
    (incident) =>
      incident.priority === 'CRITICAL' && !['RESOLVED', 'REJECTED'].includes(incident.status),
  ).length;
  // Rejected reports never enter the response flow, so they are left out of the rate.
  const accepted = total - rejected;
  const resolutionRate = accepted ? `${Math.round((resolved / accepted) * 100)}%` : '—';

  const trend = buildTrend(filtered, windowDays, now);
  const trendMax = Math.max(1, ...trend.map((point) => point.count));
  const byType = countBy(filtered, (incident) => incident.type);
  const byProvince = countBy(filtered, (incident) => incident.province || 'Unknown').slice(0, 5);
  const byStatus = STATUS_ORDER.map((status) => ({
    label: statusLabel(status),
    count: count(status),
  })).filter((row) => row.count > 0);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime(),
  );

  return (
    <div className="space-y-4">
      <AdminPageActions>
        <button
          type="button"
          onClick={() => exportIncidentsCsv(sorted, 'community-shield-report.csv')}
          disabled={total === 0}
          className={actionButtonClass}
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </AdminPageActions>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          label="Time window"
          value={windowId}
          onChange={(value) => setWindowId(value as WindowId)}
        >
          {WINDOWS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect label="Province" value={province} onChange={setProvince}>
          <option value="All">All provinces</option>
          {provinces.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </FilterSelect>
        <span className="text-[11px] text-slate-500">
          {loading ? 'Loading...' : `${total} of ${incidents.length} incidents in range`}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Incidents" value={total} icon={Activity} />
        <StatCard label="Resolved" value={resolved} icon={CheckCircle2} tone="emerald" />
        <StatCard
          label="Pending Verification"
          value={count('SUBMITTED')}
          icon={Clock}
          tone="amber"
        />
        <StatCard label="Active Critical" value={activeCritical} icon={AlertOctagon} tone="red" />
        <StatCard
          label="Resolution Rate"
          value={resolutionRate}
          icon={TrendingUp}
          tone="blue"
          note="Resolved ÷ non-rejected"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Trend */}
        <section className={`${cardClass} space-y-3 p-4 xl:col-span-8`}>
          <div>
            <h3 className="text-[14px] font-bold text-slate-900">Reported Incidents Over Time</h3>
            <p className="text-[11px] text-slate-500">Number of reports per period.</p>
          </div>
          <div className="flex h-[150px] items-end gap-2 pt-2">
            {trend.map((point, index) => (
              <div
                key={index}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <span className="text-[10px] font-mono text-slate-500">{point.count}</span>
                <div
                  className="w-full max-w-8 rounded-t bg-[#2589F5]"
                  style={{ height: `${(point.count / trendMax) * 100}%`, minHeight: 2 }}
                  title={`${point.label}: ${point.count}`}
                />
                <span className="whitespace-nowrap text-[9.5px] text-slate-500">{point.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* By type */}
        <section className={`${cardClass} space-y-3 p-4 xl:col-span-4`}>
          <h3 className="text-[14px] font-bold text-slate-900">Incidents by Type</h3>
          <BarList rows={byType} total={Math.max(1, total)} />
        </section>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {PRIORITIES.map((priority) => (
          <div
            key={priority.id}
            className={`flex items-center justify-between rounded-xl border bg-white p-3.5 ${priority.className}`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">
              {priority.label}
            </span>
            <span className="text-[20px] font-bold">
              {filtered.filter((incident) => incident.priority === priority.id).length}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <section className={`${cardClass} space-y-3 p-4 xl:col-span-6`}>
          <h3 className="text-[14px] font-bold text-slate-900">Incident Distribution</h3>
          <CambodiaNationalMap incidents={filtered} heightClass="h-[260px]" />
        </section>

        <section className={`${cardClass} space-y-3 p-4 xl:col-span-3`}>
          <h3 className="text-[14px] font-bold text-slate-900">Top Provinces</h3>
          <BarList rows={byProvince} total={Math.max(1, total)} barClass="bg-amber-500" />
        </section>

        <section className={`${cardClass} space-y-3 p-4 xl:col-span-3`}>
          <h3 className="text-[14px] font-bold text-slate-900">By Status</h3>
          <BarList rows={byStatus} total={Math.max(1, total)} barClass="bg-emerald-500" />
        </section>
      </div>

      {/* Records */}
      <section className={`${cardClass} p-4`}>
        <h3 className="mb-3 text-[14px] font-bold text-slate-900">Incident Records</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] text-slate-500">
                <th className="py-2.5 pr-3 font-medium">Incident ID</th>
                <th className="px-3 py-2.5 font-medium">Type</th>
                <th className="px-3 py-2.5 font-medium">Province</th>
                <th className="px-3 py-2.5 font-medium">Priority</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="py-2.5 pl-3 text-right font-medium">Assigned Team</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {sorted.map((incident) => (
                <tr key={incident.id} className="hover:bg-slate-100">
                  <td className="whitespace-nowrap py-3 pr-3 font-mono text-blue-600">
                    <Link
                      href={`/admin/incidents/${incident.id}`}
                      className="no-underline hover:underline"
                    >
                      {incident.id}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-slate-900">{incident.type}</td>
                  <td className="px-3 py-3 text-slate-700">{incident.province || '—'}</td>
                  <td className="px-3 py-3">
                    <PriorityBadge priority={incident.priority} />
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={incident.status} />
                  </td>
                  <td
                    className={`py-3 pl-3 text-right ${
                      incident.assignedTeam ? 'text-slate-700' : 'text-slate-500'
                    }`}
                  >
                    {incident.assignedTeam ?? 'Unassigned'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && sorted.length === 0 && (
            <p className="p-6 text-center text-[12px] text-slate-500">
              No incidents in this range.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

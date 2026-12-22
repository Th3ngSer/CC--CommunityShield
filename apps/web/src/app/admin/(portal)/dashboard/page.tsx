'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';

import { USE_MOCK } from '@/admin-portal/api/api';
import { CambodiaNationalMap } from '@/admin-portal/components/cambodia-national-map';
import { formatReportedAt } from '@/admin-portal/components/incident-table';
import { PriorityBadge, StatusBadge } from '@/admin-portal/components/status-badge';
import { useIncidents } from '@/admin-portal/hooks/use-incidents';
import type { AdminIncident } from '@/admin-portal/types/types';

type StatsRange = '7D' | '30D' | '90D';

// Number of chart points and days per point for each range.
const RANGES: Record<StatsRange, { buckets: number; days: number }> = {
  '7D': { buckets: 7, days: 1 },
  '30D': { buckets: 6, days: 5 },
  '90D': { buckets: 9, days: 10 },
};

const DAY_MS = 24 * 60 * 60 * 1000;

function buildSeries(incidents: AdminIncident[], range: StatsRange, now: number) {
  const { buckets, days } = RANGES[range];
  const counts = new Array<number>(buckets).fill(0);

  for (const incident of incidents) {
    const age = Math.floor((now - new Date(incident.reportedAt).getTime()) / (DAY_MS * days));
    const index = buckets - 1 - age;
    if (index >= 0 && index < buckets) counts[index] = (counts[index] ?? 0) + 1;
  }

  return counts;
}

function useApiHealth() {
  const [state, setState] = useState<'checking' | 'ok' | 'error'>('checking');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/v1/health', { signal: controller.signal })
      .then((response) => setState(response.ok ? 'ok' : 'error'))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setState('error');
      });
    return () => controller.abort();
  }, []);

  return state;
}

function Sparkline({ series, stroke }: { series: number[]; stroke: string }) {
  const max = Math.max(1, ...series);
  const points = series
    .map((value, index) => {
      const x = (index / Math.max(1, series.length - 1)) * 80;
      const y = 26 - (value / max) * 22;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 80 28" className="h-8 w-24 shrink-0 overflow-visible" aria-hidden="true">
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

const cardClass = 'rounded-xl border border-[#1D304D] bg-[#0F1D32] p-4';

export default function AdminDashboardPage() {
  const { incidents, loading, error } = useIncidents();
  const apiHealth = useApiHealth();
  const [now] = useState(() => Date.now());

  const [mapFilter, setMapFilter] = useState('All');
  const [statsRange, setStatsRange] = useState<StatsRange>('7D');
  const [selectedId, setSelectedId] = useState<string | undefined>();

  const counts = useMemo(() => {
    const byStatus = (...statuses: AdminIncident['status'][]) =>
      incidents.filter((incident) => statuses.includes(incident.status)).length;

    return {
      total: incidents.length,
      critical: incidents.filter((incident) => incident.priority === 'CRITICAL').length,
      pending: byStatus('SUBMITTED'),
      awaitingAssignment: byStatus('VERIFIED'),
      active: byStatus('VERIFIED', 'ASSIGNED', 'IN_PROGRESS'),
      resolved: byStatus('RESOLVED'),
      rejected: byStatus('REJECTED'),
    };
  }, [incidents]);

  const recentIncidents = useMemo(
    () =>
      [...incidents].sort(
        (a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime(),
      ),
    [incidents],
  );

  const incidentTypes = useMemo(
    () =>
      [...new Set(incidents.map((incident) => incident.type))].sort((a, b) => a.localeCompare(b)),
    [incidents],
  );

  const filteredMapIncidents =
    mapFilter === 'All' ? incidents : incidents.filter((incident) => incident.type === mapFilter);

  const selectedIncident = incidents.find((incident) => incident.id === selectedId);

  const statsSeries = buildSeries(incidents, statsRange, now);
  const seriesMax = Math.max(1, ...statsSeries);
  const seriesPoint = (value: number, index: number) => ({
    x: (index / (statsSeries.length - 1)) * 280,
    y: 70 - (value / seriesMax) * 55,
  });
  const sparkPoints = statsSeries
    .map((value, index) => {
      const { x, y } = seriesPoint(value, index);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const percent = (value: number) => (counts.total ? (value / counts.total) * 100 : 0);
  const donut = [
    { label: 'Resolved', value: counts.resolved, color: '#10B981', dot: 'bg-emerald-500' },
    { label: 'In Response', value: counts.active, color: '#2589F5', dot: 'bg-[#2589F5]' },
    { label: 'Pending Verification', value: counts.pending, color: '#F59E0B', dot: 'bg-amber-500' },
    { label: 'Rejected', value: counts.rejected, color: '#64748B', dot: 'bg-slate-500' },
  ];
  const donutSegments = donut.map((segment, index) => ({
    ...segment,
    length: percent(segment.value),
    offset: donut.slice(0, index).reduce((sum, previous) => sum + percent(previous.value), 0),
  }));

  // 7-day trend for each KPI card's sparkline.
  const trend = (...statuses: AdminIncident['status'][]) =>
    buildSeries(
      statuses.length
        ? incidents.filter((incident) => statuses.includes(incident.status))
        : incidents,
      '7D',
      now,
    );

  const activeProvinces = new Set(
    incidents
      .filter((incident) => ['VERIFIED', 'ASSIGNED', 'IN_PROGRESS'].includes(incident.status))
      .map((incident) => incident.province)
      .filter(Boolean),
  ).size;

  const kpis = [
    {
      title: 'Total Incidents',
      value: counts.total,
      note: `${counts.critical} critical`,
      noteClass: 'text-red-400',
      showTrendIcon: true,
      icon: AlertTriangle,
      iconClass: 'border-red-700/70 bg-red-950 text-red-400',
      series: trend(),
      stroke: '#F87171',
    },
    {
      title: 'Pending Reports',
      value: counts.pending,
      note: `${counts.awaitingAssignment} verified, awaiting assignment`,
      noteClass: 'text-amber-400',
      showTrendIcon: false,
      icon: Clock,
      iconClass: 'border-amber-700/70 bg-amber-950 text-amber-400',
      series: trend('SUBMITTED'),
      stroke: '#FBBF24',
    },
    {
      title: 'In Response',
      value: counts.active,
      note: `${activeProvinces} province${activeProvinces === 1 ? '' : 's'} active`,
      noteClass: 'text-[#60A5FA]',
      showTrendIcon: false,
      icon: ShieldAlert,
      iconClass: 'border-blue-700/70 bg-blue-950 text-[#3B9BFF]',
      series: trend('VERIFIED', 'ASSIGNED', 'IN_PROGRESS'),
      stroke: '#3B9BFF',
    },
    {
      title: 'Resolved Incidents',
      value: counts.resolved,
      note: `${percent(counts.resolved).toFixed(1)}% cleared`,
      noteClass: 'text-emerald-400',
      showTrendIcon: true,
      icon: CheckCircle2,
      iconClass: 'border-emerald-700/70 bg-emerald-950 text-emerald-400',
      series: trend('RESOLVED'),
      stroke: '#34D399',
    },
  ];

  const systemStatus = [
    {
      name: 'API Service',
      metric: '/api/v1/health',
      ok: apiHealth === 'ok',
      label: apiHealth === 'checking' ? 'Checking' : apiHealth === 'ok' ? 'Healthy' : 'Unreachable',
    },
    {
      name: 'Incident Data Source',
      metric: USE_MOCK ? 'Mock data (API endpoints pending)' : 'Live API',
      ok: !USE_MOCK,
      label: USE_MOCK ? 'Demo' : 'Live',
    },
    {
      name: 'Incident Feed',
      metric: loading ? 'Loading…' : `${counts.total} incidents loaded`,
      ok: !error,
      label: error ? 'Error' : 'Healthy',
    },
  ];

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-[12px] text-red-400">
          {error}
        </p>
      )}

      {/* Row 1: KPI cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.title}
              className="space-y-3 rounded-xl border border-[#24324A] bg-[#18243A] px-5 py-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-slate-400">{kpi.title}</span>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${kpi.iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[30px] font-bold leading-none tracking-tight text-white">
                    {loading ? '–' : kpi.value}
                  </div>
                  <div
                    className={`mt-2 flex items-center gap-1 truncate text-[11px] ${kpi.noteClass}`}
                  >
                    {kpi.showTrendIcon && <TrendingUp className="h-3.5 w-3.5 shrink-0" />}
                    <span className="truncate">{kpi.note}</span>
                  </div>
                </div>
                <Sparkline series={kpi.series} stroke={kpi.stroke} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: map + alerts / system status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className={`${cardClass} min-w-0 space-y-3 lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3B9BFF]" />
              <div>
                <h2 className="text-[15px] font-bold text-white">
                  Cambodia Flood Risk &amp; Incident Map
                </h2>
                <p className="text-[11px] text-slate-400">
                  Reported incidents by province and severity. Click a pin for details.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-0.5 rounded-lg border border-[#1D304D] bg-[#0A1424] p-0.5">
              {['All', ...incidentTypes].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMapFilter(tab)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    mapFilter === tab
                      ? 'bg-[#1D7DFA] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <CambodiaNationalMap
            incidents={filteredMapIncidents}
            selectedId={selectedId}
            onSelectItem={setSelectedId}
            heightClass="h-[340px]"
          />

          {selectedIncident && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#1A2B45] bg-[#0A1424] px-3 py-2 text-[12px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#60A5FA]">{selectedIncident.id}</span>
                <span className="font-medium text-white">{selectedIncident.title}</span>
                <PriorityBadge priority={selectedIncident.priority} />
                <StatusBadge status={selectedIncident.status} />
              </div>
              <Link
                href={`/admin/incidents/${selectedIncident.id}`}
                className="flex items-center gap-0.5 text-[11px] font-medium text-[#60A5FA] no-underline hover:text-white"
              >
                Open <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-4">
          {/* Latest alerts */}
          <div className={`${cardClass} space-y-2.5`}>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-[14px] font-bold text-white">
                <ShieldAlert className="h-4 w-4 text-red-400" />
                Latest Emergency Alerts
              </h3>
              <Link
                href="/admin/incidents"
                className="flex items-center gap-0.5 text-[11px] font-medium text-[#60A5FA] no-underline hover:text-white"
              >
                View All <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {recentIncidents.slice(0, 3).map((incident) => (
                <Link
                  key={incident.id}
                  href={`/admin/incidents/${incident.id}`}
                  className="block w-full space-y-1 rounded-lg border border-[#1A2B45] bg-[#0A1424] p-2.5 no-underline transition-colors hover:border-[#2589F5]/45"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[12px] font-semibold text-white">
                      {incident.title}
                    </span>
                    <PriorityBadge priority={incident.priority} />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{[incident.location, incident.province].filter(Boolean).join(', ')}</span>
                    <span>{formatReportedAt(incident.reportedAt)}</span>
                  </div>
                </Link>
              ))}
              {!loading && recentIncidents.length === 0 && (
                <p className="text-[12px] text-slate-400">No incidents reported yet.</p>
              )}
            </div>
          </div>

          {/* System status */}
          <div className={`${cardClass} space-y-2.5`}>
            <h3 className="flex items-center gap-2 text-[14px] font-bold text-white">
              <Activity className="h-4 w-4 text-emerald-400" />
              System Status
            </h3>
            <div className="space-y-2">
              {systemStatus.map((service) => (
                <div
                  key={service.name}
                  className="flex items-center justify-between rounded-lg border border-[#1A2B45] bg-[#0A1424] px-3 py-2 text-[12px]"
                >
                  <div>
                    <div className="font-medium text-slate-200">{service.name}</div>
                    <div className="text-[10px] text-slate-400">{service.metric}</div>
                  </div>
                  <span
                    className={`flex items-center gap-1 text-[11px] font-semibold ${
                      service.ok ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        service.ok ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                    {service.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: statistics + response progress */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className={`${cardClass} space-y-3`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-bold text-white">Incident Statistics</h3>
              <p className="text-[11px] text-slate-400">
                Reported incidents over the selected window
              </p>
            </div>
            <div className="flex items-center gap-1">
              {(Object.keys(RANGES) as StatsRange[]).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setStatsRange(range)}
                  className={`cursor-pointer rounded px-2 py-0.5 text-[10px] font-semibold ${
                    statsRange === range
                      ? 'bg-[#1D7DFA] text-white'
                      : 'bg-[#0A1424] text-slate-400 hover:text-white'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[115px] pt-2">
            <svg viewBox="0 0 280 80" className="h-full w-full overflow-visible">
              <defs>
                <linearGradient id="adminStatGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2589F5" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#2589F5" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points={`0,80 ${sparkPoints} 280,80`} fill="url(#adminStatGrad)" />
              <polyline fill="none" stroke="#3B9BFF" strokeWidth="2.2" points={sparkPoints} />
              {statsSeries.map((value, index) => {
                const { x, y } = seriesPoint(value, index);
                return (
                  <circle key={index} cx={x} cy={y} r="2.5" fill="#60A5FA">
                    <title>{`${value} incident${value === 1 ? '' : 's'}`}</title>
                  </circle>
                );
              })}
            </svg>
          </div>
        </div>

        <div className={`${cardClass} flex flex-col justify-between`}>
          <div>
            <h3 className="text-[14px] font-bold text-white">Response Progress</h3>
            <p className="text-[11px] text-slate-400">Share of incidents at each stage</p>
          </div>
          <div className="flex items-center gap-8 py-2">
            <div className="relative h-24 w-24 shrink-0">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#182B47" strokeWidth="4.2" />
                {donutSegments
                  .filter((segment) => segment.length > 0)
                  .map((segment) => (
                    <circle
                      key={segment.label}
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      pathLength={100}
                      stroke={segment.color}
                      strokeWidth="4.2"
                      strokeDasharray={`${segment.length} 100`}
                      strokeDashoffset={-segment.offset}
                    />
                  ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[15px] font-bold leading-none text-white">
                  {Math.round(percent(counts.resolved))}%
                </span>
                <span className="mt-0.5 text-[9px] text-slate-400">Resolved</span>
              </div>
            </div>
            <div className="flex-1 space-y-2 text-[12px]">
              {donut.map((segment) => (
                <div key={segment.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className={`h-2.5 w-2.5 rounded-full ${segment.dot}`} />
                    {segment.label}
                  </span>
                  <span className="font-semibold text-white">{segment.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: recent reports */}
      <div className={cardClass}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[15px] font-bold text-white">Recent Emergency Reports</h3>
          <Link
            href="/admin/incidents"
            className="flex items-center gap-1 text-[12px] font-medium text-[#60A5FA] no-underline hover:text-white"
          >
            View All <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#1A2B45] text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-2">Incident ID</th>
                <th className="px-2 py-2">Title</th>
                <th className="px-2 py-2">Location</th>
                <th className="px-2 py-2">Priority</th>
                <th className="px-2 py-2">Status</th>
                <th className="py-2 pl-2 text-right">Reported</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#17263E] text-[12px]">
              {recentIncidents.slice(0, 5).map((incident) => (
                <tr key={incident.id} className="hover:bg-[#13243E]/60">
                  <td className="py-2.5 pr-2 font-semibold text-[#60A5FA]">
                    <Link
                      href={`/admin/incidents/${incident.id}`}
                      className="no-underline hover:underline"
                    >
                      {incident.id}
                    </Link>
                  </td>
                  <td className="px-2 py-2.5 font-medium text-white">{incident.title}</td>
                  <td className="px-2 py-2.5 text-slate-300">
                    {[incident.location, incident.province].filter(Boolean).join(', ')}
                  </td>
                  <td className="px-2 py-2.5">
                    <PriorityBadge priority={incident.priority} />
                  </td>
                  <td className="px-2 py-2.5">
                    <StatusBadge status={incident.status} />
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-2 text-right font-mono text-slate-300">
                    {formatReportedAt(incident.reportedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

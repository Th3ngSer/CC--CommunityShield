'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ChevronRight, MapPin, ShieldAlert, Users } from 'lucide-react';

import { CambodiaNationalMap } from '../components/cambodia-national-map';
import { formatReportedAt } from '../components/incident-table';
import { PriorityBadge, StatusBadge } from '../components/status-badge';
import {
  MAP_STATUS_GROUPS,
  useAdminSettings,
  type MapStatusGroup,
} from '../hooks/use-admin-settings';
import { useIncidents } from '../hooks/use-incidents';
import type { AdminIncident, IncidentStatus } from '../types/types';

const PRIORITY_RANK: Record<AdminIncident['priority'], number> = {
  CRITICAL: 3,
  HIGH: 2,
  MEDIUM: 1,
  LOW: 0,
};

const cardClass = 'rounded-xl border border-slate-200 bg-white';

const tabClass = (active: boolean) =>
  `cursor-pointer rounded-lg border px-3 py-1.5 text-[12px] font-medium ${
    active
      ? 'border-[#2589F5] bg-[#1D7DFA] text-white'
      : 'border-slate-200 bg-white text-slate-700 hover:text-slate-900'
  }`;

export function MapView() {
  const { incidents, loading, error } = useIncidents();
  const settings = useAdminSettings();

  // null until the admin picks a tab, so the saved defaults apply first.
  const [typeOverride, setTypeFilter] = useState<string | null>(null);
  const [statusOverride, setStatusGroup] = useState<MapStatusGroup | null>(null);
  // null until the admin toggles it, so the saved preference applies first.
  const [floodZonesOverride, setFloodZonesOverride] = useState<boolean | null>(null);
  const [selectedId, setSelectedId] = useState<string | undefined>();

  const showFloodZones = floodZonesOverride ?? settings.showFloodZones;

  const types = useMemo(
    () =>
      [...new Set(incidents.map((incident) => incident.type))].sort((a, b) => a.localeCompare(b)),
    [incidents],
  );

  // A saved type that no incident has any more falls back to all types.
  const typeFilter = typeOverride ?? (types.includes(settings.mapType) ? settings.mapType : 'All');
  const statusGroup = statusOverride ?? settings.mapStatusGroup;

  const visible = useMemo(() => {
    const statuses: readonly IncidentStatus[] | null =
      MAP_STATUS_GROUPS.find((group) => group.id === statusGroup)?.statuses ?? null;
    return incidents.filter(
      (incident) =>
        (typeFilter === 'All' || incident.type === typeFilter) &&
        (!statuses || statuses.includes(incident.status)),
    );
  }, [incidents, typeFilter, statusGroup]);

  const provinces = useMemo(() => {
    // Count per province and keep its highest-priority incident.
    const byProvince = new Map<string, { name: string; count: number; top: AdminIncident }>();
    for (const incident of visible) {
      const name = incident.province || 'Unknown province';
      const entry = byProvince.get(name);
      if (!entry) {
        byProvince.set(name, { name, count: 1, top: incident });
        continue;
      }
      entry.count += 1;
      if (PRIORITY_RANK[incident.priority] > PRIORITY_RANK[entry.top.priority]) {
        entry.top = incident;
      }
    }
    return [...byProvince.values()].sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name),
    );
  }, [visible]);

  const selected = visible.find((incident) => incident.id === selectedId) ?? visible[0];
  const maxCount = Math.max(1, ...provinces.map((province) => province.count));

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
          {error}
        </p>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...types].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={tabClass(typeFilter === type)}
            >
              {type === 'All' ? 'All Types' : type}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {MAP_STATUS_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => setStatusGroup(group.id)}
              className={tabClass(statusGroup === group.id)}
            >
              {group.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Map */}
        <div className={`${cardClass} relative space-y-3 p-4 xl:col-span-8`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">National Incident Map</h2>
              <p className="text-[11px] text-slate-500">
                {loading
                  ? 'Loading incidents...'
                  : `${visible.length} of ${incidents.length} incidents shown. Select a pin for details.`}
              </p>
            </div>
            <label className="flex cursor-pointer select-none items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] text-slate-800">
              <input
                type="checkbox"
                checked={showFloodZones}
                onChange={(event) => setFloodZonesOverride(event.target.checked)}
                className="accent-[#1D7DFA]"
              />
              Flood-prone zones
            </label>
          </div>

          <CambodiaNationalMap
            incidents={visible}
            selectedId={selected?.id}
            onSelectItem={setSelectedId}
            showFloodZones={showFloodZones}
            initialZoom={settings.mapZoom}
            heightClass="h-[460px]"
          />
        </div>

        <div className="min-w-0 space-y-4 xl:col-span-4">
          {/* Selected incident */}
          <section className={`${cardClass} space-y-2.5 p-4`}>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-[13px] font-bold text-slate-900">
                <ShieldAlert className="h-4 w-4 text-blue-600" />
                Selected Incident
              </h3>
              {selected && (
                <span className="font-mono text-[11px] text-blue-600">{selected.id}</span>
              )}
            </div>

            {selected ? (
              <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13px] font-semibold text-slate-900">{selected.title}</span>
                  <PriorityBadge priority={selected.priority} />
                </div>
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0 text-blue-600" />
                  {[selected.location, selected.province].filter(Boolean).join(', ')}
                </p>
                <p className="text-[11px] text-slate-500">
                  Reported {formatReportedAt(selected.reportedAt)} by {selected.reporterName}
                </p>
                <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                  <span className="flex min-w-0 items-center gap-1.5 text-slate-500">
                    <Users className="h-3 w-3 shrink-0" />
                    <span className="truncate">{selected.assignedTeam ?? 'Unassigned'}</span>
                  </span>
                  <StatusBadge status={selected.status} />
                </div>
                <Link
                  href={`/admin/incidents/${selected.id}`}
                  className="mt-1 flex items-center justify-center gap-1 rounded-lg bg-[#1D7DFA] px-3 py-1.5 text-[12px] font-semibold text-white no-underline hover:bg-[#166FE0]"
                >
                  Open incident <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <p className="text-[12px] text-slate-500">No incidents match these filters.</p>
            )}
          </section>

          {/* Province summary */}
          <section className={`${cardClass} space-y-3 p-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-slate-900">Incidents by Province</h3>
              <span className="text-[11px] text-slate-500">{provinces.length} provinces</span>
            </div>
            <div className="space-y-2.5">
              {provinces.map((province) => (
                <button
                  key={province.name}
                  type="button"
                  onClick={() => setSelectedId(province.top.id)}
                  className="w-full cursor-pointer space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-left hover:border-[#2589F5]/45"
                >
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-slate-900">{province.name}</span>
                    <span className="font-mono text-slate-700">{province.count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#2589F5]"
                      style={{ width: `${(province.count / maxCount) * 100}%` }}
                    />
                  </div>
                </button>
              ))}
              {!loading && provinces.length === 0 && (
                <p className="text-[12px] text-slate-500">Nothing to show.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

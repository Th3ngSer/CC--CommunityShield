'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Activity, CheckCircle2, ChevronDown, Clock, Search, Users } from 'lucide-react';

import { CambodiaNationalMap } from '../components/cambodia-national-map';
import { formatReportedAt } from '../components/incident-table';
import { PriorityBadge, StatusBadge } from '../components/status-badge';
import { StatCard } from '../components/stat-card';
import { useIncidents, useResponders } from '../hooks/use-incidents';
import type { AdminIncident, IncidentStatus, Responder } from '../types/types';

const ACTIVE_STATUSES: IncidentStatus[] = ['ASSIGNED', 'IN_PROGRESS'];

type TeamStatus = 'AVAILABLE' | 'DEPLOYED';

interface TeamRow extends Responder {
  incidents: AdminIncident[];
  active: AdminIncident[];
  resolved: number;
  status: TeamStatus;
}

function belongsTo(incident: AdminIncident, responder: Responder) {
  return incident.assignedResponderId
    ? incident.assignedResponderId === responder.id
    : incident.assignedTeam === responder.displayName;
}

const cardClass = 'rounded-xl border border-slate-200 bg-white';

function TeamStatusBadge({ status }: { status: TeamStatus }) {
  return status === 'DEPLOYED' ? (
    <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-medium text-amber-700">
      Deployed
    </span>
  ) : (
    <span className="inline-flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700">
      Available
    </span>
  );
}

export function TeamsView() {
  const { incidents, loading: incidentsLoading, error: incidentsError } = useIncidents();
  const { responders, loading: respondersLoading, error: respondersError } = useResponders();
  const loading = incidentsLoading || respondersLoading;
  const error = incidentsError ?? respondersError;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TeamStatus>('ALL');
  const [selectedId, setSelectedId] = useState<string | undefined>();

  const teams = useMemo<TeamRow[]>(
    () =>
      responders.map((responder) => {
        const own = incidents.filter((incident) => belongsTo(incident, responder));
        const active = own.filter((incident) => ACTIVE_STATUSES.includes(incident.status));
        return {
          ...responder,
          incidents: own,
          active,
          resolved: own.filter((incident) => incident.status === 'RESOLVED').length,
          status: active.length > 0 ? 'DEPLOYED' : 'AVAILABLE',
        };
      }),
    [responders, incidents],
  );

  const filteredTeams = teams.filter((team) => {
    const query = search.trim().toLowerCase();
    return (
      (!query ||
        team.displayName.toLowerCase().includes(query) ||
        team.id.toLowerCase().includes(query)) &&
      (statusFilter === 'ALL' || team.status === statusFilter)
    );
  });

  const awaitingAssignment = incidents.filter((incident) => incident.status === 'VERIFIED');
  const deployed = teams.filter((team) => team.status === 'DEPLOYED').length;
  const selected = teams.find((team) => team.id === selectedId) ?? teams[0];

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Response Teams" value={teams.length} icon={Users} />
        <StatCard
          label="Available"
          value={teams.length - deployed}
          icon={CheckCircle2}
          tone="emerald"
          note="No active assignment"
        />
        <StatCard
          label="Deployed"
          value={deployed}
          icon={Activity}
          tone="amber"
          note="Handling at least one incident"
        />
        <StatCard
          label="Awaiting Assignment"
          value={awaitingAssignment.length}
          icon={Clock}
          tone="blue"
          note="Verified reports with no team"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Team list */}
        <section className={`${cardClass} min-w-0 space-y-3 p-4 xl:col-span-8`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-slate-900">Response Teams</h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search teams..."
                  aria-label="Search teams"
                  className="rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-[12px] text-slate-900 placeholder:text-slate-400 focus:border-[#2589F5] focus:outline-none"
                />
              </div>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value as 'ALL' | TeamStatus)}
                  aria-label="Team status"
                  className="cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-[12px] text-slate-800 focus:border-[#2589F5] focus:outline-none"
                >
                  <option value="ALL">All statuses</option>
                  <option value="AVAILABLE">Available</option>
                  <option value="DEPLOYED">Deployed</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] text-slate-500">
                  <th className="py-2.5 pr-3 font-medium">Team ID</th>
                  <th className="px-3 py-2.5 font-medium">Team Name</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Active Incidents</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Resolved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px]">
                {filteredTeams.map((team) => (
                  <tr
                    key={team.id}
                    onClick={() => setSelectedId(team.id)}
                    className={`cursor-pointer transition-colors ${
                      team.id === selected?.id ? 'bg-slate-100' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="whitespace-nowrap py-3 pr-3 font-mono text-blue-600">
                      {team.id}
                    </td>
                    <td className="px-3 py-3 font-medium text-slate-900">
                      <button
                        type="button"
                        onClick={() => setSelectedId(team.id)}
                        className="cursor-pointer text-left hover:underline"
                      >
                        {team.displayName}
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <TeamStatusBadge status={team.status} />
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      {team.active.length === 0
                        ? '—'
                        : team.active.map((incident) => incident.id).join(', ')}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-slate-700">
                      {team.resolved}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading && (
              <p className="p-6 text-center text-[12px] text-slate-500">Loading teams...</p>
            )}
            {!loading && filteredTeams.length === 0 && (
              <p className="p-6 text-center text-[12px] text-slate-500">No teams found.</p>
            )}
          </div>
        </section>

        {/* Awaiting assignment */}
        <section className={`${cardClass} min-w-0 space-y-3 p-4 xl:col-span-4`}>
          <div>
            <h3 className="text-[14px] font-bold text-slate-900">Awaiting Assignment</h3>
            <p className="text-[11px] text-slate-500">Verified reports that still need a team.</p>
          </div>
          <div className="space-y-2">
            {awaitingAssignment.map((incident) => (
              <Link
                key={incident.id}
                href={`/admin/incidents/${incident.id}`}
                className="block space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-2.5 no-underline hover:border-[#2589F5]/45"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[12px] font-semibold text-slate-900">
                    {incident.title}
                  </span>
                  <PriorityBadge priority={incident.priority} />
                </div>
                <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                  <span>{incident.province || incident.location}</span>
                  <span className="text-blue-600">Assign →</span>
                </div>
              </Link>
            ))}
            {!loading && awaitingAssignment.length === 0 && (
              <p className="text-[12px] text-slate-500">Every verified report has a team.</p>
            )}
          </div>
        </section>
      </div>

      {/* Selected team */}
      {selected && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <section className={`${cardClass} min-w-0 space-y-3 p-4 xl:col-span-5`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">{selected.displayName}</h3>
                <p className="font-mono text-[11px] text-slate-500">{selected.id}</p>
              </div>
              <TeamStatusBadge status={selected.status} />
            </div>
            <div className="space-y-2">
              {selected.incidents.map((incident) => (
                <Link
                  key={incident.id}
                  href={`/admin/incidents/${incident.id}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 no-underline hover:border-[#2589F5]/45"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium text-slate-900">
                      {incident.title}
                    </p>
                    <p className="text-[10.5px] text-slate-500">
                      {incident.id} · {formatReportedAt(incident.reportedAt)}
                    </p>
                  </div>
                  <StatusBadge status={incident.status} />
                </Link>
              ))}
              {selected.incidents.length === 0 && (
                <p className="text-[12px] text-slate-500">No incidents assigned to this team.</p>
              )}
            </div>
          </section>

          <section className={`${cardClass} space-y-3 p-4 xl:col-span-7`}>
            <div>
              <h3 className="text-[14px] font-bold text-slate-900">Team Incident Locations</h3>
              <p className="text-[11px] text-slate-500">
                Incidents assigned to {selected.displayName}, placed by province.
              </p>
            </div>
            <CambodiaNationalMap
              incidents={selected.incidents}
              showFloodZones={false}
              heightClass="h-[260px]"
            />
          </section>
        </div>
      )}
    </div>
  );
}

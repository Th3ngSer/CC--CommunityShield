import {
  Activity,
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  FilePlus2,
  Search,
  Users,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {
  Incident,
  IncidentStatus,
  NavSection,
  OperationalStage,
  PortalSnapshot,
  Priority,
  TeamAvailability,
} from '../types/responder';
import {EmergencyTypeIcon, PriorityBadge, StatusBadge} from '../../shared/components/Badges';
import {CambodiaBasinMap} from '../components/CambodiaBasinMap';
import {IncidentDetailPanel} from '../components/IncidentDetailPanel';

interface OverviewViewProps {
  snapshot: PortalSnapshot;
  selectedIncidentId: string;
  onSelectIncident: (id: string) => void;
  onNavigate: (section: NavSection, incidentId?: string) => void;
  onUpdateIncidentStatus: (
    id: string,
    payload: {
      status?: IncidentStatus;
      stage?: OperationalStage;
      fieldNotes?: string;
    },
  ) => Promise<void>;
  onUpdateAvailability: (availability: TeamAvailability) => Promise<void>;
  saving: boolean;
}

export function OverviewView({
  snapshot,
  selectedIncidentId,
  onSelectIncident,
  onNavigate,
  onUpdateIncidentStatus,
  onUpdateAvailability,
  saving,
}: OverviewViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | IncidentStatus>(
    'All',
  );

  const selectedIncident: Incident =
    snapshot.incidents.find((i) => i.id === selectedIncidentId) ??
    snapshot.incidents[0];

  const activeOpsCount = snapshot.incidents.filter(
    (i) => i.status === 'In Progress' || i.status === 'Dispatched',
  ).length;
  const completedCount = snapshot.incidents.filter(
    (i) => i.status === 'Completed',
  ).length;

  const filteredIncidents = useMemo(() => {
    return snapshot.incidents
      .filter((inc) => {
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          inc.id.toLowerCase().includes(q) ||
          inc.title.toLowerCase().includes(q) ||
          inc.location.toLowerCase().includes(q);
        const matchesPriority =
          priorityFilter === 'All' || inc.priority === priorityFilter;
        const matchesStatus =
          statusFilter === 'All' || inc.status === statusFilter;
        return matchesQuery && matchesPriority && matchesStatus;
      })
      .slice(0, 4);
  }, [snapshot.incidents, searchQuery, priorityFilter, statusFilter]);

  const maxWeekly = Math.max(
    ...snapshot.analytics.completedThisWeek.map((d) => d.count),
    1,
  );

  const quickStatusOptions: TeamAvailability[] = [
    'Available',
    'On-Mission',
    'Off-Duty',
  ];

  // Sparkline points for Avg Response Time
  const series = snapshot.analytics.avgResponseSeries;
  const minS = Math.min(...series) - 1;
  const maxS = Math.max(...series) + 1;
  const sparkPoints = series
    .map((val, idx) => {
      const x = (idx / Math.max(series.length - 1, 1)) * 180;
      const y = 44 - ((val - minS) / Math.max(maxS - minS, 1)) * 34;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-4">
      {/* Row 1: 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-start justify-between">
          <div>
            <div className="text-[12px] font-medium text-slate-400">
              Assigned Incidents
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-[26px] font-bold text-white leading-none">
                {snapshot.incidents.length}
              </span>
              <span className="text-[11px] font-medium text-[#60A5FA]">
                +2 New Today
              </span>
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#15315B] border border-[#2589F5]/35 flex items-center justify-center text-[#3B9BFF]">
            <ClipboardList className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-start justify-between">
          <div>
            <div className="text-[12px] font-medium text-slate-400">
              Active Operations
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-[26px] font-bold text-white leading-none">
                {activeOpsCount}
              </span>
              <span className="text-[11px] font-medium text-amber-400">
                Battambang & Kampot
              </span>
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
            <Activity className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-start justify-between">
          <div>
            <div className="text-[12px] font-medium text-slate-400">
              Completed Today
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-[26px] font-bold text-white leading-none">
                {completedCount}
              </span>
              <span className="text-[11px] font-medium text-emerald-400">
                100% On-Time SLA
              </span>
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-start justify-between">
          <div>
            <div className="text-[12px] font-medium text-slate-400">
              Available Team Members
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-[26px] font-bold text-white leading-none">
                {snapshot.team.members.length}
              </span>
              <span className="text-[11px] font-medium text-violet-400">
                All Units Field-Ready
              </span>
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-violet-500/15 border border-violet-500/35 flex items-center justify-center text-violet-400">
            <Users className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Row 2: Team Status Strip */}
      <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-2 flex-1">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Team ID
            </div>
            <div className="text-[12px] font-semibold text-white mt-0.5">
              {snapshot.team.id}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Squad Name
            </div>
            <div className="text-[12px] font-semibold text-white mt-0.5">
              {snapshot.team.name}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Assigned Zone
            </div>
            <div className="text-[12px] font-medium text-slate-200 mt-0.5">
              Cambodia Basin (West)
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Team Lead
            </div>
            <div className="text-[12px] font-medium text-slate-200 mt-0.5">
              {snapshot.team.leader}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Primary Vehicle
            </div>
            <div className="text-[12px] font-medium text-slate-200 mt-0.5">
              {snapshot.team.primaryVehicle}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Current Status
            </div>
            <div className="mt-0.5">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                {snapshot.team.availability}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {quickStatusOptions.map((opt) => {
            const active = snapshot.team.availability === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onUpdateAvailability(opt)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D7DFA] border-[#2589F5] text-white'
                    : 'bg-[#0B1525] border-[#1D304D] text-slate-300 hover:text-white hover:border-[#2C4770]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 3: Active Emergency Assignments + Selected Incident Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-[15px] font-bold text-white">
                Active Emergency Assignments
              </h2>
              <p className="text-[11px] text-slate-400">
                Select any incident row to inspect field logistics and dispatch
                controls.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assignments')}
              className="text-[12px] font-medium text-[#60A5FA] hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ID, emergency, or location..."
                className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none pl-8 pr-3 py-1.5 text-[12px] text-slate-200 placeholder:text-slate-500"
              />
            </div>
            <select
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as 'All' | Priority)
              }
              className="rounded-lg bg-[#0A1424] border border-[#1D304D] px-2.5 py-1.5 text-[12px] text-slate-200 focus:outline-none focus:border-[#2589F5]"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | IncidentStatus)
              }
              className="rounded-lg bg-[#0A1424] border border-[#1D304D] px-2.5 py-1.5 text-[12px] text-slate-200 focus:outline-none focus:border-[#2589F5]"
            >
              <option value="All">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Assigned">Assigned</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Assignments Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1A2B45] text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-2">Incident ID</th>
                  <th className="py-2 px-2">Emergency</th>
                  <th className="py-2 px-2">Location</th>
                  <th className="py-2 px-2">Priority</th>
                  <th className="py-2 px-2">Dispatched</th>
                  <th className="py-2 px-2">Status</th>
                  <th className="py-2 pl-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#17263E] text-[12px]">
                {filteredIncidents.map((inc) => {
                  const isSelected = inc.id === selectedIncident.id;
                  return (
                    <tr
                      key={inc.id}
                      onClick={() => onSelectIncident(inc.id)}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-red-500/10 hover:bg-red-500/15'
                          : 'hover:bg-[#13243E]/60'
                      }`}
                    >
                      <td className="py-2.5 pr-2 font-semibold text-white whitespace-nowrap">
                        <span
                          className={
                            inc.priority === 'Critical' ? 'text-red-400' : ''
                          }
                        >
                          {inc.id}
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-2">
                          <EmergencyTypeIcon
                            emergencyType={inc.emergencyType}
                            priority={inc.priority}
                          />
                          <span className="font-medium text-slate-100">
                            {inc.emergencyType}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-slate-300">
                        {inc.location}
                      </td>
                      <td className="py-2.5 px-2">
                        <PriorityBadge priority={inc.priority} />
                      </td>
                      <td className="py-2.5 px-2 text-slate-400 whitespace-nowrap">
                        {inc.dispatchedAt}
                      </td>
                      <td className="py-2.5 px-2">
                        <StatusBadge status={inc.status} />
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectIncident(inc.id);
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#1D7DFA] text-white'
                              : 'bg-[#0B1627] border border-[#1D304D] text-slate-200 hover:border-[#2589F5]'
                          }`}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredIncidents.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-6 text-center text-slate-400 text-[12px]"
                    >
                      No assignments match your current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5">
          <IncidentDetailPanel
            incident={selectedIncident}
            onUpdateStatus={onUpdateIncidentStatus}
            onNavigate={onNavigate}
            saving={saving}
          />
        </div>
      </div>

      {/* Row 4: Map Monitoring + Response Progress Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-[15px] font-bold text-white">
                Map Monitoring — Cambodia Basin
              </h2>
              <p className="text-[11px] text-slate-400">
                Real-time flood telemetry & active unit positioning across
                regional sectors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="text-[12px] font-medium text-[#60A5FA] hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
            >
              Open Map <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <CambodiaBasinMap
            incidents={snapshot.incidents}
            selectedIncidentId={selectedIncident.id}
            onSelectIncident={onSelectIncident}
            compact
          />
        </div>

        <div className="xl:col-span-5 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-[15px] font-bold text-white">
                  Response Progress — {selectedIncident.id}
                </h2>
                <p className="text-[11px] text-slate-400">
                  Live stage milestones & unit dispatch verification.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('progress', selectedIncident.id)}
                className="text-[12px] font-medium text-[#60A5FA] hover:text-white flex items-center gap-1 shrink-0 cursor-pointer"
              >
                Full Timeline <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {selectedIncident.timeline.map((step, idx) => {
                const isDone = step.state === 'completed';
                const isCurrent = step.state === 'current';
                return (
                  <div
                    key={step.stage}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                      isCurrent
                        ? 'bg-[#12294B] border-[#2589F5]/60'
                        : 'bg-[#0A1424] border-[#182942]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                          isDone
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : isCurrent
                              ? 'bg-[#2589F5] text-white'
                              : 'bg-[#132238] text-slate-400 border border-[#223554]'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </span>
                      <span
                        className={`text-[12px] font-medium ${
                          isDone
                            ? 'text-emerald-300'
                            : isCurrent
                              ? 'text-white'
                              : 'text-slate-400'
                        }`}
                      >
                        {idx + 1}. {step.stage}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {step.timestamp ?? 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#1A2B45] flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                onUpdateIncidentStatus(selectedIncident.id, {
                  stage: 'Arrived at Scene',
                  status: 'In Progress',
                })
              }
              className="flex-1 px-3 py-1.5 rounded-lg bg-[#0B1627] hover:bg-[#13243E] border border-[#1D304D] text-[11px] font-medium text-slate-200 cursor-pointer"
            >
              Mark Arrived
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                onUpdateIncidentStatus(selectedIncident.id, {
                  stage: 'Responding',
                  status: 'In Progress',
                })
              }
              className="flex-1 px-3 py-1.5 rounded-lg bg-[#0B1627] hover:bg-[#13243E] border border-[#1D304D] text-[11px] font-medium text-slate-200 cursor-pointer"
            >
              Responding
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                onUpdateIncidentStatus(selectedIncident.id, {
                  stage: 'Completed',
                  status: 'Completed',
                })
              }
              className="flex-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[11px] font-semibold text-white cursor-pointer"
            >
              Mark Completed
            </button>
          </div>
        </div>
      </div>

      {/* Row 5: 3 Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Completed This Week */}
        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[13px] font-bold text-white">
              Completed This Week
            </h3>
            <span className="text-[11px] font-semibold text-emerald-400">
              {snapshot.analytics.weeklyDeltaLabel}
            </span>
          </div>
          <div className="h-[92px] flex items-end justify-between gap-2 pt-2">
            {snapshot.analytics.completedThisWeek.map((bar, idx) => {
              const heightPct = Math.round((bar.count / maxWeekly) * 100);
              const isGreen = idx === 3 || idx === 6;
              return (
                <div
                  key={bar.day}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <div
                    className={`w-full rounded-t ${
                      isGreen ? 'bg-emerald-500' : 'bg-[#2589F5]'
                    }`}
                    style={{height: `${Math.max(heightPct, 14)}%`}}
                    title={`${bar.day}: ${bar.count} incidents`}
                  />
                  <span className="text-[10px] text-slate-400">{bar.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Avg Response Time */}
        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[13px] font-bold text-white">
              Avg Response Time
            </h3>
            <span className="text-[12px] font-bold text-[#60A5FA] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {snapshot.analytics.avgResponseTime}
            </span>
          </div>
          <div className="h-[92px] flex items-center">
            <svg viewBox="0 0 180 50" className="w-full h-full overflow-visible">
              <polyline
                fill="none"
                stroke="#2589F5"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparkPoints}
              />
              {series.map((val, idx) => {
                const x = (idx / Math.max(series.length - 1, 1)) * 180;
                const y = 44 - ((val - minS) / Math.max(maxS - minS, 1)) * 34;
                const isLast = idx === series.length - 1;
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={y}
                    r={isLast ? 3 : 1.8}
                    fill={isLast ? '#10B981' : '#60A5FA'}
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Assignment Distribution */}
        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[13px] font-bold text-white">
              Assignment Distribution
            </h3>
            <span className="text-[11px] text-slate-400">
              {snapshot.analytics.distribution.total} incidents
            </span>
          </div>
          <div className="flex items-center gap-5 pt-1">
            <div className="relative w-20 h-20 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#182B47"
                  strokeWidth="4.2"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="4.2"
                  strokeDasharray="56 100"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#2589F5"
                  strokeWidth="4.2"
                  strokeDasharray="22 100"
                  strokeDashoffset="-56"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="4.2"
                  strokeDasharray="16 100"
                  strokeDashoffset="-78"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-[12px] font-bold text-white">
                {snapshot.analytics.distribution.completedPercent}%
              </div>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>
                  Completed ({snapshot.analytics.distribution.completedCount})
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-2 h-2 rounded-full bg-[#2589F5]" />
                <span>
                  In Progress ({snapshot.analytics.distribution.inProgressCount})
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>
                  Assigned ({snapshot.analytics.distribution.assignedCount})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 6: Resolution Reports Table */}
      <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-[15px] font-bold text-white">
              Resolution Reports
            </h2>
            <p className="text-[11px] text-slate-400">
              Recent post-incident reports submitted by {snapshot.team.id}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="px-3 py-1.5 rounded-lg bg-[#1D7DFA] hover:bg-[#166FE0] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />+ Create Resolution Report
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1A2B45] text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-2">Report ID</th>
                <th className="py-2 px-2">Incident ID</th>
                <th className="py-2 px-2">Emergency Type</th>
                <th className="py-2 px-2">Resolution Status</th>
                <th className="py-2 px-2">Submitted By</th>
                <th className="py-2 px-2">Date</th>
                <th className="py-2 px-2">Review Status</th>
                <th className="py-2 pl-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#17263E] text-[12px]">
              {snapshot.reports.slice(0, 3).map((rep) => (
                <tr key={rep.id} className="hover:bg-[#13243E]/60">
                  <td className="py-2.5 pr-2 font-semibold text-white">
                    {rep.id}
                  </td>
                  <td className="py-2.5 px-2 font-semibold text-[#60A5FA]">
                    {rep.incidentId}
                  </td>
                  <td className="py-2.5 px-2 text-slate-200">
                    {rep.emergencyType}
                  </td>
                  <td className="py-2.5 px-2">
                    <StatusBadge status={rep.resolutionStatus} />
                  </td>
                  <td className="py-2.5 px-2 text-slate-300">
                    {rep.submittedBy}
                  </td>
                  <td className="py-2.5 px-2 text-slate-400">{rep.date}</td>
                  <td className="py-2.5 px-2">
                    <StatusBadge status={rep.reviewStatus} />
                  </td>
                  <td className="py-2.5 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => onNavigate('reports')}
                      className="text-[11px] font-medium text-[#60A5FA] hover:text-white cursor-pointer"
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Row 7: Bottom Split Row (Notifications + Team Profile — TEAM-04) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[14px] font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#3B9BFF]" />
              Notifications
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="text-[12px] font-medium text-[#60A5FA] hover:text-white flex items-center gap-1 cursor-pointer"
            >
              View All Notifications <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2">
            {snapshot.notifications.slice(0, 3).map((ntf) => (
              <button
                key={ntf.id}
                type="button"
                onClick={() => onNavigate('notifications')}
                className={`w-full text-left p-2.5 rounded-lg border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                  ntf.severity === 'critical'
                    ? 'bg-red-500/10 border-red-500/30 hover:border-red-500/50'
                    : 'bg-[#0A1424] border-[#1A2B45] hover:border-[#2589F5]/40'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <AlertCircle
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      ntf.severity === 'critical'
                        ? 'text-red-400'
                        : ntf.severity === 'warning'
                          ? 'text-amber-400'
                          : ntf.severity === 'success'
                            ? 'text-emerald-400'
                            : 'text-[#3B9BFF]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-white truncate">
                      {ntf.title}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {ntf.summary}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {ntf.timestamp}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-[14px] font-bold text-white">
                  Team Profile — {snapshot.team.id}
                </h2>
                <p className="text-[11px] text-slate-400">
                  {snapshot.team.name} • {snapshot.team.members.length} Active
                  Personnel
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('team')}
                className="text-[12px] font-medium text-[#60A5FA] hover:text-white flex items-center gap-1 cursor-pointer"
              >
                Edit Roster <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {snapshot.team.members.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="p-2.5 rounded-lg bg-[#0A1424] border border-[#1A2B45] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-white truncate">
                      {m.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {m.role} • {m.specialty}
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#1A2B45] text-[11px] text-slate-400 flex items-center justify-between">
            <span>Radio: {snapshot.team.radioFrequency}</span>
            <span className="text-emerald-400">{snapshot.team.gpsSync}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

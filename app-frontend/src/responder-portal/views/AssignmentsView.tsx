import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  ClipboardList,
  Search,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {
  Incident,
  IncidentStatus,
  NavSection,
  OperationalStage,
  Priority,
} from '../types/responder';
import {EmergencyTypeIcon, PriorityBadge, StatusBadge} from '../../shared/components/Badges';
import {IncidentDetailPanel} from '../components/IncidentDetailPanel';

interface AssignmentsViewProps {
  incidents: Incident[];
  selectedIncidentId: string;
  onSelectIncident: (id: string) => void;
  onUpdateIncidentStatus: (
    id: string,
    payload: {
      status?: IncidentStatus;
      stage?: OperationalStage;
      fieldNotes?: string;
    },
  ) => Promise<void>;
  onNavigate: (section: NavSection, incidentId?: string) => void;
  saving: boolean;
}

export function AssignmentsView({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  onUpdateIncidentStatus,
  onNavigate,
  saving,
}: AssignmentsViewProps) {
  const [tab, setTab] = useState<'all' | 'active' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | IncidentStatus>(
    'All',
  );

  const selectedIncident =
    incidents.find((i) => i.id === selectedIncidentId) ?? incidents[0];

  const criticalHighCount = incidents.filter(
    (i) => i.priority === 'Critical' || i.priority === 'High',
  ).length;
  const inProgressCount = incidents.filter(
    (i) => i.status === 'In Progress' || i.status === 'Dispatched',
  ).length;
  const completedCount = incidents.filter(
    (i) => i.status === 'Completed',
  ).length;
  const activeCount = incidents.length - completedCount;

  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      if (tab === 'active' && inc.status === 'Completed') return false;
      if (tab === 'completed' && inc.status !== 'Completed') return false;

      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        inc.id.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.location.toLowerCase().includes(q);
      const matchesP =
        priorityFilter === 'All' || inc.priority === priorityFilter;
      const matchesS = statusFilter === 'All' || inc.status === statusFilter;

      return matchesQ && matchesP && matchesS;
    });
  }, [incidents, tab, searchQuery, priorityFilter, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] text-slate-400">Total Assigned</div>
            <div className="text-[26px] font-bold text-white mt-1">
              {incidents.length}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#15315B] border border-[#2589F5]/35 flex items-center justify-center text-[#3B9BFF]">
            <ClipboardList className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] text-slate-400">Critical / High</div>
            <div className="text-[26px] font-bold text-red-400 mt-1">
              {criticalHighCount}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-red-500/15 border border-red-500/35 flex items-center justify-center text-red-400">
            <AlertOctagon className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] text-slate-400">In Progress</div>
            <div className="text-[26px] font-bold text-amber-400 mt-1">
              {inProgressCount}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
            <Activity className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] text-slate-400">Completed</div>
            <div className="text-[26px] font-bold text-emerald-400 mt-1">
              {completedCount}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-[15px] font-bold text-white">
                Assigned Incident Queue
              </h2>
              <p className="text-[11px] text-slate-400">
                All active and historical emergency dispatches for Flood Rescue
                Team 04.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(
                [
                  {id: 'all', label: `All (${incidents.length})`},
                  {id: 'active', label: `Active (${activeCount})`},
                  {id: 'completed', label: `Completed (${completedCount})`},
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border cursor-pointer transition-colors ${
                    tab === t.id
                      ? 'bg-[#1D7DFA] border-[#2589F5] text-white'
                      : 'bg-[#0A1424] border-[#1D304D] text-slate-300 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, emergency, or location..."
                className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none pl-8 pr-3 py-1.5 text-[12px] text-slate-200 placeholder:text-slate-500"
              />
            </div>
            <select
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as 'All' | Priority)
              }
              className="rounded-lg bg-[#0A1424] border border-[#1D304D] px-2.5 py-1.5 text-[12px] text-slate-200 focus:outline-none"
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
              className="rounded-lg bg-[#0A1424] border border-[#1D304D] px-2.5 py-1.5 text-[12px] text-slate-200 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Assigned">Assigned</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1A2B45] text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-2">ID</th>
                  <th className="py-2 px-2">Emergency</th>
                  <th className="py-2 px-2">Location</th>
                  <th className="py-2 px-2">Priority</th>
                  <th className="py-2 px-2">Assigned</th>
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
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-red-500/10 hover:bg-red-500/15'
                          : 'hover:bg-[#13243E]/60'
                      }`}
                    >
                      <td className="py-2.5 pr-2 font-semibold whitespace-nowrap">
                        <span
                          className={
                            inc.priority === 'Critical'
                              ? 'text-red-400'
                              : 'text-white'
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
                          className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                            isSelected
                              ? 'bg-[#1D7DFA] text-white'
                              : 'bg-[#0B1627] border border-[#1D304D] text-slate-200 hover:border-[#2589F5]'
                          }`}
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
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
    </div>
  );
}

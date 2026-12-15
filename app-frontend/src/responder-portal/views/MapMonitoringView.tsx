import {MapPin, Navigation, Radio, Search, ShieldCheck} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {
  Incident,
  NavSection,
  Priority,
  TeamProfile,
} from '../types/responder';
import {PriorityBadge, StatusBadge} from '../../shared/components/Badges';
import {CambodiaBasinMap} from '../components/CambodiaBasinMap';

interface MapMonitoringViewProps {
  incidents: Incident[];
  team: TeamProfile;
  selectedIncidentId: string;
  onSelectIncident: (id: string) => void;
  onNavigate: (section: NavSection, incidentId?: string) => void;
}

export function MapMonitoringView({
  incidents,
  team,
  selectedIncidentId,
  onSelectIncident,
  onNavigate,
}: MapMonitoringViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All');
  const [showIncidents, setShowIncidents] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [showRadarGrid, setShowRadarGrid] = useState(true);
  const [routeNotice, setRouteNotice] = useState(false);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        inc.id.toLowerCase().includes(q) ||
        inc.location.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q);
      const matchesP =
        priorityFilter === 'All' || inc.priority === priorityFilter;
      return matchesQ && matchesP;
    });
  }, [incidents, searchQuery, priorityFilter]);

  const selected =
    filteredIncidents.find((i) => i.id === selectedIncidentId) ??
    filteredIncidents[0] ??
    incidents[0];

  return (
    <div className="space-y-4">
      {/* Top Map Controls Bar */}
      <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[210px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search location, sector, or ID..."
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
        </div>

        {/* Layer Toggle Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {
              label: 'Incidents',
              active: showIncidents,
              toggle: () => setShowIncidents((v) => !v),
            },
            {
              label: 'Rescue Routes',
              active: showRoutes,
              toggle: () => setShowRoutes((v) => !v),
            },
            {
              label: 'Safe Zones',
              active: showSafeZones,
              toggle: () => setShowSafeZones((v) => !v),
            },
            {
              label: 'Radar Grid',
              active: showRadarGrid,
              toggle: () => setShowRadarGrid((v) => !v),
            },
          ].map((layer) => (
            <button
              key={layer.label}
              type="button"
              onClick={layer.toggle}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                layer.active
                  ? 'bg-[#1D7DFA] border-[#2589F5] text-white'
                  : 'bg-[#0A1424] border-[#1D304D] text-slate-300 hover:text-white'
              }`}
            >
              {layer.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Map + Side Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4">
          <CambodiaBasinMap
            incidents={filteredIncidents}
            selectedIncidentId={selected.id}
            onSelectIncident={onSelectIncident}
            showIncidents={showIncidents}
            showRoutes={showRoutes}
            showSafeZones={showSafeZones}
            showRadarGrid={showRadarGrid}
          />
        </div>

        <div className="xl:col-span-4 space-y-4">
          {/* Selected Incident Card */}
          <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-bold text-[#60A5FA]">
                  {selected.id}
                </span>
                <PriorityBadge priority={selected.priority} />
              </div>
              <StatusBadge status={selected.status} />
            </div>

            <div>
              <h3 className="text-[15px] font-bold text-white">
                {selected.title}
              </h3>
              <p className="text-[12px] text-slate-300 mt-1.5 leading-relaxed">
                {selected.brief}
              </p>
            </div>

            <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-3 space-y-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#3B9BFF]" /> Coordinates
              </div>
              <div className="text-[12px] font-mono text-[#60A5FA]">
                {selected.coordinates}
              </div>
              <div className="text-[11px] text-slate-300">
                {selected.location}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('progress', selected.id)}
                className="px-3 py-2 rounded-lg bg-[#1D7DFA] hover:bg-[#166FE0] text-white text-[12px] font-semibold cursor-pointer"
              >
                Open Timeline
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRoutes(true);
                  setRouteNotice(true);
                  setTimeout(() => setRouteNotice(false), 2500);
                }}
                className="px-3 py-2 rounded-lg bg-[#0B1627] hover:bg-[#13243E] border border-[#1D304D] text-slate-200 text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-[#3B9BFF]" />
                Route to Site
              </button>
            </div>
            {routeNotice && (
              <div className="text-[11px] text-[#60A5FA]">
                Active rescue corridor highlighted from TEAM-04 to {selected.id}.
              </div>
            )}
          </div>

          {/* TEAM-04 Unit Dispatch & Telemetry Card */}
          <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#3B9BFF]" />
                {team.id} Unit Dispatch
              </h3>
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-medium">
                {team.availability}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Primary Vehicle
                </div>
                <div className="text-[12px] font-semibold text-white mt-0.5">
                  {team.primaryVehicle}
                </div>
              </div>
              <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  ETA to Site
                </div>
                <div className="text-[12px] font-semibold text-emerald-400 mt-0.5">
                  {selected.etaMinutes > 0
                    ? `${selected.etaMinutes} mins`
                    : 'Arrived / Clear'}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                Telemetry channel {team.radioFrequency} • {team.gpsSync}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import {MapPin, Navigation, ShieldCheck} from 'lucide-react';
import type {Incident, Priority} from '../types/responder';

interface CambodiaBasinMapProps {
  incidents: Incident[];
  selectedIncidentId: string;
  onSelectIncident: (id: string) => void;
  compact?: boolean;
  showIncidents?: boolean;
  showRoutes?: boolean;
  showSafeZones?: boolean;
  showRadarGrid?: boolean;
}

const PRIORITY_COLORS: Record<
  Priority,
  {fill: string; ring: string; text: string}
> = {
  Critical: {fill: '#EF4444', ring: 'rgba(239,68,68,0.28)', text: '#FCA5A5'},
  High: {fill: '#F59E0B', ring: 'rgba(245,158,11,0.24)', text: '#FCD34D'},
  Medium: {fill: '#EAB308', ring: 'rgba(234,179,8,0.22)', text: '#FEF08A'},
  Low: {fill: '#10B981', ring: 'rgba(16,185,129,0.22)', text: '#6EE7B7'},
};

export function CambodiaBasinMap({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  compact = false,
  showIncidents = true,
  showRoutes = true,
  showSafeZones = true,
  showRadarGrid = true,
}: CambodiaBasinMapProps) {
  const selected =
    incidents.find((i) => i.id === selectedIncidentId) ?? incidents[0];
  const teamPos = {x: 34, y: 55};

  return (
    <div className="flex flex-col">
      <div
        className={`relative w-full rounded-lg bg-[#07101E] border border-[#192A44] overflow-hidden ${
          compact ? 'h-[230px]' : 'h-[380px] sm:h-[420px]'
        }`}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full select-none"
        >
          <defs>
            <pattern
              id="tacGrid"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 10 0 L 0 0 0 10"
                fill="none"
                stroke="#11223B"
                strokeWidth="0.28"
              />
            </pattern>
            <radialGradient id="criticalPulse" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Tactical Radar Grid */}
          {showRadarGrid && (
            <rect width="100" height="100" fill="url(#tacGrid)" />
          )}

          {/* Cambodia Basin Regional Sector Polygons */}
          <g stroke="#223B61" strokeWidth="0.4" fill="#0F1F36" fillOpacity="0.85">
            {/* Battambang Sector */}
            <polygon points="10,25 40,21 44,53 16,60 8,42" />
            {/* Siem Reap Sector */}
            <polygon points="40,21 74,24 78,48 44,53" />
            {/* Pursat / Central Basin */}
            <polygon points="16,60 44,53 56,82 26,84" />
            {/* Kampong Cham / Kampot East-South */}
            <polygon points="44,53 78,48 84,78 56,82" />
          </g>

          {/* Sector Labels */}
          <g
            fill="#64748B"
            fontSize="2.7"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            <text x="15" y="31">
              BATTAMBANG
            </text>
            <text x="48" y="29">
              SIEM REAP
            </text>
            <text x="27" y="73">
              PURSAT
            </text>
            <text x="58" y="75">
              KAMPOT / EAST
            </text>
          </g>

          {/* River / Hydrology Corridor */}
          <path
            d="M 22,12 C 26,34 38,44 50,55 C 58,63 63,76 68,92"
            fill="none"
            stroke="#1D4ED8"
            strokeOpacity="0.55"
            strokeWidth="0.7"
          />
          <path
            d="M 65,16 C 62,33 58,45 50,55"
            fill="none"
            stroke="#1D4ED8"
            strokeOpacity="0.4"
            strokeWidth="0.5"
          />

          {/* Safe Zones */}
          {showSafeZones && (
            <g>
              <circle
                cx="39"
                cy="38"
                r="2.2"
                fill="rgba(16,185,129,0.18)"
                stroke="#10B981"
                strokeWidth="0.35"
              />
              <circle cx="39" cy="38" r="0.8" fill="#10B981" />
              <text x="41.5" y="38.8" fill="#6EE7B7" fontSize="2.2">
                Shelter Alpha
              </text>

              <circle
                cx="53"
                cy="62"
                r="2.2"
                fill="rgba(16,185,129,0.18)"
                stroke="#10B981"
                strokeWidth="0.35"
              />
              <circle cx="53" cy="62" r="0.8" fill="#10B981" />
              <text x="55.5" y="62.8" fill="#6EE7B7" fontSize="2.2">
                High-Ground Staging
              </text>
            </g>
          )}

          {/* Rescue Route Line from TEAM-04 to selected incident */}
          {showRoutes && selected && (
            <g>
              <line
                x1={teamPos.x}
                y1={teamPos.y}
                x2={selected.mapPos.x}
                y2={selected.mapPos.y}
                stroke="#38BDF8"
                strokeWidth="0.65"
                strokeDasharray="1.8 1.2"
              />
            </g>
          )}

          {/* Incident Markers */}
          {showIncidents &&
            incidents.slice(0, 6).map((inc) => {
              const isResolved = inc.status === 'Completed';
              const isSelected = inc.id === selectedIncidentId;
              const palette = isResolved
                ? {
                    fill: '#10B981',
                    ring: 'rgba(16,185,129,0.22)',
                    text: '#6EE7B7',
                  }
                : PRIORITY_COLORS[inc.priority];

              return (
                <g
                  key={inc.id}
                  onClick={() => onSelectIncident(inc.id)}
                  className="cursor-pointer"
                >
                  {(inc.priority === 'Critical' && !isResolved) || isSelected ? (
                    <circle
                      cx={inc.mapPos.x}
                      cy={inc.mapPos.y}
                      r={isSelected ? 7.5 : 5.5}
                      fill={palette.ring}
                      stroke={palette.fill}
                      strokeOpacity="0.65"
                      strokeWidth="0.4"
                    />
                  ) : null}
                  <circle
                    cx={inc.mapPos.x}
                    cy={inc.mapPos.y}
                    r={isSelected ? 2.2 : 1.7}
                    fill={palette.fill}
                    stroke="#07101E"
                    strokeWidth="0.45"
                  />
                  <text
                    x={inc.mapPos.x + 2.6}
                    y={inc.mapPos.y + 0.8}
                    fill={isSelected ? '#FFFFFF' : palette.text}
                    fontSize={isSelected ? '2.6' : '2.2'}
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {inc.id}
                  </text>
                </g>
              );
            })}

          {/* TEAM-04 Active Unit Marker */}
          <g>
            <circle
              cx={teamPos.x}
              cy={teamPos.y}
              r="3.2"
              fill="rgba(37,137,245,0.28)"
              stroke="#3B9BFF"
              strokeWidth="0.4"
            />
            <circle
              cx={teamPos.x}
              cy={teamPos.y}
              r="1.6"
              fill="#2589F5"
              stroke="#FFFFFF"
              strokeWidth="0.45"
            />
            <text
              x={teamPos.x + 2.6}
              y={teamPos.y + 0.8}
              fill="#93C5FD"
              fontSize="2.4"
              fontWeight="700"
            >
              TEAM-04
            </text>
          </g>
        </svg>

        {/* Top-left Telemetry Pill */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-2 px-2.5 py-1 rounded bg-[#0C1728]/90 border border-[#1E3354] text-[10px] text-slate-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Live Sector Telemetry</span>
          <span className="text-slate-500">•</span>
          <span className="text-[#60A5FA]">{selected?.sector}</span>
        </div>

        {/* Top-right Unit Indicator */}
        {!compact && selected && (
          <div className="absolute top-2.5 right-2.5 hidden sm:flex items-center gap-2 px-2.5 py-1 rounded bg-[#0C1728]/90 border border-[#1E3354] text-[10px] text-slate-300">
            <Navigation className="w-3 h-3 text-[#3B9BFF]" />
            <span>Route to {selected.id}</span>
            <span className="text-emerald-400 font-semibold">
              {selected.etaMinutes > 0
                ? `${selected.etaMinutes}m ETA`
                : 'On-Site'}
            </span>
          </div>
        )}

        {/* Legend Bar */}
        <div className="absolute bottom-0 inset-x-0 px-3 py-1.5 bg-[#091323]/95 border-t border-[#182942] flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" /> Critical
            Incident
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> High Priority
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-yellow-400" /> Medium
            Priority
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Resolved /
            Safe Zone
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#2589F5]" /> TEAM-04 Unit
          </span>
        </div>
      </div>

      {!compact && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#3B9BFF]" />
            Click any incident node on the tactical grid to inspect coordinates
            and dispatch routes.
          </span>
          <span className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            GPS Sync Active
          </span>
        </div>
      )}
    </div>
  );
}

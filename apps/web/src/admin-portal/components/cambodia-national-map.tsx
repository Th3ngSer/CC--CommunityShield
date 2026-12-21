'use client';

import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';

import { incidentMapPosition } from '../lib/map-positions';
import type { AdminIncident, IncidentPriority } from '../types/types';

interface CambodiaNationalMapProps {
  incidents?: AdminIncident[];
  selectedId?: string;
  onSelectItem?: (id: string) => void;
  showFloodZones?: boolean;
  heightClass?: string;
}

const SEVERITY_COLORS: Record<IncidentPriority, { fill: string; ring: string }> = {
  CRITICAL: { fill: '#EF4444', ring: 'rgba(239,68,68,0.28)' },
  HIGH: { fill: '#F59E0B', ring: 'rgba(245,158,11,0.24)' },
  MEDIUM: { fill: '#3B82F6', ring: 'rgba(59,130,246,0.22)' },
  LOW: { fill: '#10B981', ring: 'rgba(16,185,129,0.22)' },
};

export function CambodiaNationalMap({
  incidents = [],
  selectedId,
  onSelectItem,
  showFloodZones = true,
  heightClass = 'h-[310px]',
}: CambodiaNationalMapProps) {
  const [zoom, setZoom] = useState(1);
  const gridId = `adminTacGrid-${useId()}`;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-[#192A44] bg-[#07101E] ${heightClass}`}
    >
      {/* Zoom controls */}
      <div className="absolute left-3 top-3 z-10 flex flex-col overflow-hidden rounded-lg border border-[#1E3354] bg-[#0D1A2F]/95">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
          className="cursor-pointer border-b border-[#1E3354] p-1.5 text-slate-300 hover:bg-[#162947] hover:text-white"
          aria-label="Zoom in"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
          className="cursor-pointer border-b border-[#1E3354] p-1.5 text-slate-300 hover:bg-[#162947] hover:text-white"
          aria-label="Zoom out"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          className="cursor-pointer p-1.5 text-slate-300 hover:bg-[#162947] hover:text-white"
          aria-label="Reset zoom"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full select-none transition-transform duration-200"
        style={{ transform: `scale(${zoom})` }}
      >
        <defs>
          <pattern id={gridId} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#102038" strokeWidth="0.25" />
          </pattern>
        </defs>

        <rect width="100" height="100" fill={`url(#${gridId})`} />

        {/* Stylised Cambodia national boundary */}
        <path
          d="M 18,32 C 25,22 45,20 65,24 C 79,27 86,40 82,56 C 78,70 62,84 44,82 C 30,80 17,69 14,53 C 12,43 14,37 18,32 Z"
          fill="#0E1E36"
          stroke="#213B61"
          strokeWidth="0.6"
        />

        {/* Tonle Sap lake basin */}
        <ellipse
          cx="37"
          cy="47"
          rx="7.5"
          ry="4.2"
          transform="rotate(24 37 47)"
          fill="#153E75"
          fillOpacity="0.65"
          stroke="#2563EB"
          strokeOpacity="0.6"
          strokeWidth="0.45"
        />

        {/* Mekong river corridor */}
        <path
          d="M 65,18 C 63,34 61,51 56,64 C 53,73 51,82 49,89"
          fill="none"
          stroke="#2563EB"
          strokeWidth="0.85"
          strokeOpacity="0.7"
        />

        {/* Flood-prone zones */}
        {showFloodZones && (
          <g>
            <circle
              cx="24"
              cy="42"
              r="7.5"
              fill="rgba(239,68,68,0.16)"
              stroke="#EF4444"
              strokeOpacity="0.45"
              strokeWidth="0.35"
            />
            <circle
              cx="68"
              cy="47"
              r="6.5"
              fill="rgba(245,158,11,0.16)"
              stroke="#F59E0B"
              strokeOpacity="0.45"
              strokeWidth="0.35"
            />
          </g>
        )}

        {/* Province labels */}
        <g fill="#64748B" fontSize="2.4" fontWeight="600">
          <text x="16" y="37">
            Battambang
          </text>
          <text x="45" y="28">
            Siem Reap
          </text>
          <text x="64" y="42">
            Kampong Cham
          </text>
          <text x="53" y="61">
            Phnom Penh
          </text>
        </g>

        {/* Incident pins */}
        {incidents.map((incident) => {
          const palette = SEVERITY_COLORS[incident.priority];
          const isSelected = incident.id === selectedId;
          const pos = incidentMapPosition(incident);

          return (
            <g
              key={incident.id}
              onClick={() => onSelectItem?.(incident.id)}
              className="cursor-pointer"
            >
              <title>{`${incident.id} · ${incident.title}`}</title>
              <circle cx={pos.x} cy={pos.y} r={isSelected ? 5 : 3.5} fill={palette.ring} />
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isSelected ? 2 : 1.5}
                fill={palette.fill}
                stroke={isSelected ? '#FFFFFF' : '#07101E'}
                strokeWidth="0.4"
              />
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#182942] bg-[#091323]/95 px-3 py-1.5 text-[10px] text-slate-300">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500" /> Critical
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> High
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" /> Medium
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Low
          </span>
        </div>
        <span className="hidden font-mono text-slate-500 sm:inline">11.5564° N, 104.9282° E</span>
      </div>
    </div>
  );
}

'use client';

import 'leaflet/dist/leaflet.css';

import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { CAMBODIA_CENTER, incidentMapPosition } from '../lib/map-positions';
import type { AdminIncident, IncidentPriority } from '../types/types';

// Same tiles as the citizen map (citizen-portal/components/flood-map.tsx).
const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Zoom used when a single incident is shown (incident detail).
const SINGLE_INCIDENT_ZOOM = 12;

interface CambodiaNationalMapProps {
  incidents?: AdminIncident[];
  selectedId?: string;
  onSelectItem?: (id: string) => void;
  showFloodZones?: boolean;
  /** Zoom the map opens at and returns to on reset (MAP_ZOOM_OPTIONS in admin settings). */
  initialZoom?: number;
  heightClass?: string;
}

const SEVERITY_COLORS: Record<IncidentPriority, string> = {
  CRITICAL: '#EF4444',
  HIGH: '#F59E0B',
  MEDIUM: '#3B82F6',
  LOW: '#10B981',
};

// Illustrative only: no flood-risk data source exists yet.
const FLOOD_ZONES = [
  { center: [12.95, 103.55] as [number, number], radius: 45_000, color: '#EF4444' },
  { center: [11.99, 105.46] as [number, number], radius: 35_000, color: '#F59E0B' },
];

/** Settings zoom (0.85 whole country ... 1.3 closest) to a Leaflet zoom level. */
function leafletZoom(settingsZoom: number) {
  if (settingsZoom <= 0.85) return 6;
  if (settingsZoom <= 1) return 7;
  if (settingsZoom <= 1.15) return 8;
  return 9;
}

interface ReadyMap {
  L: typeof import('leaflet');
  map: LeafletMap;
  pins: LayerGroup;
  zones: LayerGroup;
}

export function CambodiaNationalMap({
  incidents = [],
  selectedId,
  onSelectItem,
  showFloodZones = true,
  heightClass = 'h-[310px]',
  initialZoom = 1,
}: CambodiaNationalMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<ReadyMap | null>(null);
  const [failed, setFailed] = useState(false);
  const single = incidents.length === 1 ? incidents[0] : undefined;

  // Leaflet needs the browser, so it is loaded only after the page renders.
  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | undefined;
    import('leaflet')
      .then((L) => {
        if (cancelled || !container.current) return;
        map = L.map(container.current, { scrollWheelZoom: false }).setView(CAMBODIA_CENTER, 7);
        L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map);
        setReady({ L, map, zones: L.layerGroup().addTo(map), pins: L.layerGroup().addTo(map) });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  const resetView = () => {
    if (!ready) return;
    if (single) ready.map.setView(incidentMapPosition(single), SINGLE_INCIDENT_ZOOM);
    else ready.map.setView(CAMBODIA_CENTER, leafletZoom(initialZoom));
  };

  // Opening view; re-applied when the saved zoom loads or the shown incident changes.
  useEffect(() => {
    if (!ready) return;
    if (single) ready.map.setView(incidentMapPosition(single), SINGLE_INCIDENT_ZOOM);
    else ready.map.setView(CAMBODIA_CENTER, leafletZoom(initialZoom));
  }, [ready, single, initialZoom]);

  useEffect(() => {
    if (!ready) return;
    const { L, zones } = ready;
    zones.clearLayers();
    if (!showFloodZones) return;
    for (const zone of FLOOD_ZONES) {
      L.circle(zone.center, {
        radius: zone.radius,
        color: zone.color,
        weight: 1,
        opacity: 0.6,
        fillColor: zone.color,
        fillOpacity: 0.15,
        interactive: false,
      }).addTo(zones);
    }
  }, [ready, showFloodZones]);

  useEffect(() => {
    if (!ready) return;
    const { L, pins } = ready;
    pins.clearLayers();
    for (const incident of incidents) {
      const selected = incident.id === selectedId;
      const size = selected ? 22 : 16;
      const label = `${incident.id} · ${incident.title}`;
      const tooltip = document.createElement('span');
      tooltip.textContent = label;

      const pin = L.marker(incidentMapPosition(incident), {
        icon: L.divIcon({
          className: '',
          iconSize: [size, size],
          html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${
            SEVERITY_COLORS[incident.priority]
          };border:${selected ? 3 : 2}px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.45)"></span>`,
        }),
        // Focusable (Enter selects) only when selecting does something.
        keyboard: Boolean(onSelectItem),
        title: label,
        alt: label,
        zIndexOffset: selected ? 1000 : 0,
      }).bindTooltip(tooltip);
      if (onSelectItem) pin.on('click', () => onSelectItem(incident.id));
      pin.addTo(pins);
    }
  }, [ready, incidents, selectedId, onSelectItem]);

  // Bring the selected pin into view without changing the admin's zoom.
  useEffect(() => {
    if (!ready || !selectedId || single) return;
    const incident = incidents.find((item) => item.id === selectedId);
    if (incident) ready.map.panTo(incidentMapPosition(incident));
    // Only when the selection changes, not on every filter change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, selectedId]);

  if (failed) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500"
      >
        The map could not be loaded.
      </p>
    );
  }

  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white ${heightClass}`}
    >
      <div className="relative min-h-0 flex-1">
        <div
          ref={container}
          role="region"
          aria-label="Incident map of Cambodia"
          className="absolute inset-0 z-0 bg-slate-200"
        />
        <button
          type="button"
          onClick={resetView}
          className="absolute right-3 top-3 z-1000 cursor-pointer rounded-md border-2 border-black/20 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
          aria-label="Reset map view"
          title="Reset map view"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3.5 border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-700">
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
        {showFloodZones && (
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-red-500/70 bg-red-500/20" />{' '}
            Flood-prone zone (illustrative)
          </span>
        )}
      </div>
    </div>
  );
}

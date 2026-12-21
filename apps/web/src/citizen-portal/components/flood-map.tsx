'use client';

import 'leaflet/dist/leaflet.css';

import type { LayerGroup, LeafletMouseEvent, Map as LeafletMap } from 'leaflet';
import { useEffect, useRef, useState } from 'react';

import { useTranslation } from '../hooks/use-translation';
import type { Coordinates } from '../types/location.types';

const CAMBODIA_CENTER: [number, number] = [12.5657, 104.991];
const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export interface MapMarker extends Coordinates {
  id: string;
  label: string;
  color: string;
  selected?: boolean;
}

interface FloodMapProps {
  label: string;
  markers: MapMarker[];
  onPick?: (coordinates: Coordinates) => void;
  onSelectMarker?: (id: string) => void;
  heightClass?: string;
}

interface ReadyMap {
  L: typeof import('leaflet');
  map: LeafletMap;
  layer: LayerGroup;
}

/** `markers`, `onPick` and `onSelectMarker` should be memoized by the caller. */
export function FloodMap({
  label,
  markers,
  onPick,
  onSelectMarker,
  heightClass = 'h-80',
}: FloodMapProps) {
  const { t } = useTranslation();
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<ReadyMap | null>(null);
  const [failed, setFailed] = useState(false);

  // Leaflet needs the browser, so it is loaded only after the page renders.
  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | undefined;
    import('leaflet')
      .then((L) => {
        if (cancelled || !container.current) return;
        map = L.map(container.current, { scrollWheelZoom: false, zoomControl: false }).setView(
          CAMBODIA_CENTER,
          7,
        );
        L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map);
        setReady({ L, map, layer: L.layerGroup().addTo(map) });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const zoom = ready.L.control.zoom({ zoomInTitle: t('Zoom in'), zoomOutTitle: t('Zoom out') });
    zoom.addTo(ready.map);
    return () => {
      zoom.remove();
    };
  }, [ready, t]);

  useEffect(() => {
    if (!ready || !onPick) return;
    const { map } = ready;
    const handleClick = (event: LeafletMouseEvent) => {
      const { lat, lng } = event.latlng.wrap();
      onPick({ latitude: lat, longitude: lng });
    };
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [ready, onPick]);

  useEffect(() => {
    if (!ready) return;
    const { L, map, layer } = ready;
    layer.clearLayers();
    for (const marker of markers) {
      const text = document.createElement('span');
      text.textContent = marker.label;
      const pin = L.circleMarker([marker.latitude, marker.longitude], {
        radius: marker.selected ? 13 : 9,
        color: '#ffffff',
        weight: 2,
        fillColor: marker.color,
        fillOpacity: 1,
      }).bindTooltip(text);
      if (onSelectMarker) pin.on('click', () => onSelectMarker(marker.id));
      pin.addTo(layer);
    }
    if (markers.length > 0) {
      const points = markers.map(({ latitude, longitude }) => L.latLng(latitude, longitude));
      // Keep the citizen's own zoom level once they have zoomed in further.
      const maxZoom = Math.max(map.getZoom(), 14);
      map.fitBounds(L.latLngBounds(points), { maxZoom, padding: [40, 40] });
    }
  }, [ready, markers, onSelectMarker]);

  if (failed) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600"
      >
        {t('The map could not be loaded.')}
      </p>
    );
  }

  return (
    <div
      ref={container}
      role="region"
      aria-label={label}
      className={`relative z-0 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 ${heightClass}`}
    />
  );
}

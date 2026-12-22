'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';

import { USE_MOCK } from '../api/report-api';
import { FloodMap } from '../components/flood-map';
import { Empty, LoadError, Loading } from '../components/load-state';
import { SampleTag } from '../components/page-title';
import { RegionalStatus } from '../components/regional-status';
import { ReportCard } from '../components/report-card';
import { useReports } from '../hooks/use-reports';
import { useTranslation } from '../hooks/use-translation';
import { sampleZones } from '../lib/mock-data';
import { toMapMarkers } from '../lib/report-utils';
import type { Message } from '../lib/translate';
import type { MapZone } from '../types/location.types';

const ZONE_STYLE: Record<MapZone['category'], { color: string; badge: string; legend: Message }> = {
  'Danger Zone': { color: '#EF4444', badge: 'bg-red-100 text-red-700', legend: 'Flood Risk' },
  'Watch Advisory': {
    color: '#F59E0B',
    badge: 'bg-amber-100 text-amber-800',
    legend: 'Advisory',
  },
  'Safe Shelter': {
    color: '#10B981',
    badge: 'bg-emerald-100 text-emerald-700',
    legend: 'Safe Shelter',
  },
};

const REPORT_COLOR = '#1D6FE8';

const FILTERS = [
  { label: 'All', value: null },
  { label: 'Flooded Areas', value: 'flood' },
  { label: 'Safe Shelters', value: 'shelters' },
  { label: 'My Reports', value: 'reports' },
] as const;

type Filter = (typeof FILTERS)[number]['value'];

const LEGEND: { color: string; legend: Message }[] = [
  ...Object.values(ZONE_STYLE).map(({ color, legend }) => ({ color, legend })),
  { color: REPORT_COLOR, legend: 'My Report' },
];

function ZoneCard({
  zone,
  selected,
  onSelect,
}: {
  zone: MapZone;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t, sample } = useTranslation();

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`block w-full cursor-pointer space-y-1.5 rounded-2xl border bg-white p-3.5 text-left ${
        selected ? 'border-[#1D6FE8]' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <span className="flex items-center justify-between gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-bold ${ZONE_STYLE[zone.category].badge}`}
        >
          {t(zone.category)}
        </span>
        <span className="text-xs font-medium text-slate-600">{sample(zone.metricLabel)}</span>
      </span>
      <span className="block text-sm font-bold text-slate-900">{sample(zone.title)}</span>
      <span className="block text-sm leading-relaxed text-slate-600">
        {sample(zone.description)}
      </span>
    </button>
  );
}

export function MapView() {
  const router = useRouter();
  const translator = useTranslation();
  const { t, sample } = translator;
  const { data: reports, error, loading, reload } = useReports();
  // Zones and shelters have no API, so only the citizen's reports remain without demo data.
  const [filter, setFilter] = useState<Filter>(USE_MOCK ? null : 'reports');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const zones = useMemo(() => {
    if (!USE_MOCK || filter === 'reports') return [];
    return sampleZones.filter(
      ({ category }) =>
        filter === null || (category === 'Safe Shelter') === (filter === 'shelters'),
    );
  }, [filter]);
  const visibleReports = useMemo(
    () =>
      filter === null || filter === 'reports'
        ? (reports ?? []).filter(
            ({ latitude, longitude }) => latitude !== null && longitude !== null,
          )
        : [],
    [filter, reports],
  );
  const markers = useMemo(
    () =>
      [
        ...zones.map(({ id, title, category, latitude, longitude }) => ({
          id,
          latitude,
          longitude,
          label: sample(title),
          color: ZONE_STYLE[category].color,
        })),
        ...toMapMarkers(visibleReports, translator).map((marker) => ({
          ...marker,
          color: REPORT_COLOR,
        })),
      ].map((marker) => ({ ...marker, selected: marker.id === selectedId })),
    [zones, visibleReports, selectedId, translator, sample],
  );

  // A report pin opens the report; a zone pin highlights its card below.
  const handleSelectMarker = useCallback(
    (id: string) => {
      if (reports?.some((report) => report.id === id)) router.push(`/citizen/my-reports/${id}`);
      else setSelectedId(id);
    },
    [reports, router],
  );
  const addressOnly = (reports?.length ?? 0) - visibleReports.length;

  return (
    <>
      {USE_MOCK && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map(({ label, value }) => (
            <button
              key={label}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold ${
                filter === value
                  ? 'border-[#1D6FE8] bg-[#1D6FE8] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              {t(label)}
            </button>
          ))}
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white shadow-sm p-2.5">
          <FloodMap
            label={t('Flood Map')}
            markers={markers}
            onSelectMarker={handleSelectMarker}
            heightClass="h-72 lg:h-[28rem]"
          />
          {USE_MOCK && (
            <div className="flex flex-wrap items-center justify-around gap-x-2 gap-y-1 py-1 text-xs font-medium text-slate-600">
              {LEGEND.map(({ color, legend }) => (
                <span key={legend} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                  {t(legend)}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {zones.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  {t('Affected Areas & Safe Shelters')}
                </h2>
                <SampleTag />
              </div>
              {filter === null && <RegionalStatus />}
              {zones.map((zone) => (
                <ZoneCard
                  key={zone.id}
                  zone={zone}
                  selected={zone.id === selectedId}
                  onSelect={() => setSelectedId(zone.id)}
                />
              ))}
            </section>
          )}

          {loading && <Loading label="Loading your reports..." />}
          {error && <LoadError message={error} onRetry={reload} />}
          {filter === 'reports' && reports && (
            <section className="space-y-2.5">
              <h2 className="text-sm font-bold text-slate-900">{t('My Reports on the Map')}</h2>
              {visibleReports.length === 0 && (
                <Empty message="None of your reports has a map point." />
              )}
              {addressOnly > 0 && (
                <p className="text-sm text-slate-600">
                  {t('Not on the map because they have only a typed address: {count}', {
                    count: addressOnly,
                  })}
                </p>
              )}
              {visibleReports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </section>
          )}
        </div>
      </div>
    </>
  );
}

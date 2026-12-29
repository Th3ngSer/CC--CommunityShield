'use client';

import { CloudRain, House, TriangleAlert, type LucideIcon } from 'lucide-react';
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

interface ZoneStyle {
  color: string;
  badge: string;
  legend: Message;
  icon: LucideIcon;
}

const ZONE_STYLE: Record<MapZone['category'], ZoneStyle> = {
  'Danger Zone': {
    color: '#EF4444',
    badge: 'bg-red-100 text-red-700',
    legend: 'Flood Risk',
    icon: TriangleAlert,
  },
  'Watch Advisory': {
    color: '#F59E0B',
    badge: 'bg-amber-100 text-amber-800',
    legend: 'Advisory',
    icon: CloudRain,
  },
  'Safe Shelter': {
    color: '#10B981',
    badge: 'bg-emerald-100 text-emerald-700',
    legend: 'Safe Shelter',
    icon: House,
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
  const { badge, icon: Icon } = ZONE_STYLE[zone.category];

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex w-full cursor-pointer items-start gap-3.5 rounded-2xl border bg-white p-4 text-left transition ${
        selected
          ? 'border-blue-700 ring-1 ring-blue-700'
          : 'border-slate-200 hover:border-blue-300 hover:shadow-md'
      }`}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${badge}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${badge}`}>
            {t(zone.category)}
          </span>
          <span className="text-sm font-semibold tabular-nums text-slate-700">
            {sample(zone.metricLabel)}
          </span>
        </span>
        <span className="mt-1.5 block text-base font-semibold text-slate-900">
          {sample(zone.title)}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-slate-600">
          {sample(zone.description)}
        </span>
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:flex sm:w-auto">
            {FILTERS.map(({ label, value }) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition-colors sm:px-5 ${
                  filter === value ? 'bg-blue-700 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {t(label)}
              </button>
            ))}
          </div>
          {filter !== 'reports' && <SampleTag />}
        </div>
      )}

      {USE_MOCK && filter === null && <RegionalStatus />}

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:sticky lg:top-22">
          <FloodMap
            label={t('Flood Map')}
            markers={markers}
            onSelectMarker={handleSelectMarker}
            heightClass="h-80 rounded-none! border-0! lg:h-[32rem]"
          />
          {USE_MOCK && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-slate-200 px-4 py-3 text-sm text-slate-700">
              {LEGEND.map(({ color, legend }) => (
                <span key={legend} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                  {t(legend)}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {zones.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">
                {t('Affected Areas & Safe Shelters')}
              </h2>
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
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">{t('My Reports on the Map')}</h2>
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

'use client';

import {
  AlertTriangle,
  ChevronRight,
  ClipboardList,
  Map as MapIcon,
  PhoneCall,
  Siren,
} from 'lucide-react';
import Link from 'next/link';

import { USE_MOCK } from '../api/report-api';
import { FloodScene } from '../components/flood-scene';
import { LoadError, Loading } from '../components/load-state';
import { SampleTag } from '../components/page-title';
import { ReportCard } from '../components/report-card';
import { useReports } from '../hooks/use-reports';
import { useTranslation } from '../hooks/use-translation';
import { sampleWarning } from '../lib/mock-data';

const HOTLINES = [
  { number: '118', label: 'Fire', className: 'bg-red-600 hover:bg-red-700' },
  { number: '119', label: 'Ambulance', className: 'bg-emerald-700 hover:bg-emerald-800' },
] as const;

const SERVICES = [
  {
    href: '/citizen/map',
    title: 'See the flood map',
    icon: MapIcon,
    iconClass: 'bg-blue-100 text-blue-700',
  },
  {
    href: '/citizen/my-reports',
    title: 'Check my reports',
    icon: ClipboardList,
    iconClass: 'bg-amber-100 text-amber-800',
  },
] as const;

function FloodWarning() {
  const { t, sample } = useTranslation();
  return (
    <Link
      href="/citizen/map"
      className="flex items-center gap-3.5 rounded-2xl border border-red-200 bg-red-50 p-4 transition hover:border-red-400"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2 text-sm font-bold text-red-700">
          {t('Flood warning')} <SampleTag />
        </span>
        <span className="block text-base font-bold text-slate-900">
          {sample(sampleWarning.title)}
        </span>
        <span className="block text-sm text-slate-700">{sample(sampleWarning.message)}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
    </Link>
  );
}

export function HomeView() {
  const { t } = useTranslation();
  const { data: reports, error, loading, reload } = useReports();
  const latest = reports?.[0];

  return (
    <>
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-sky-100 via-blue-100 to-cyan-100 p-5 sm:p-8">
        <div className="relative z-10 space-y-4 sm:max-w-[56%]">
          <h2 className="text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
            {t('Is there a flood near you?')}
          </h2>
          <Link
            href="/citizen/reports"
            className="flex w-full items-center justify-center gap-3 rounded-2xl bg-red-600 px-6 py-5 text-xl font-bold text-white shadow-md transition hover:bg-red-700 sm:w-auto sm:max-w-sm"
          >
            <Siren className="h-7 w-7 shrink-0" aria-hidden="true" />
            {t('Report now')}
          </Link>
          <p className="text-sm text-slate-700">{t('It only takes a few short steps.')}</p>
        </div>
        <FloodScene className="-mx-5 -mb-5 mt-2 aspect-video w-[calc(100%+2.5rem)] max-w-none sm:absolute sm:bottom-0 sm:right-0 sm:m-0 sm:aspect-auto sm:h-full sm:w-[42%] sm:mask-l-from-85%" />
      </section>

      {USE_MOCK && <FloodWarning />}

      <div className="grid gap-4 sm:grid-cols-2">
        {SERVICES.map(({ href, title, icon: Icon, iconClass }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-lg font-bold text-slate-900 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <span
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
            >
              <Icon className="h-7 w-7" aria-hidden="true" />
            </span>
            <span className="flex-1">{t(title)}</span>
            <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          </Link>
        ))}
      </div>

      <section className="space-y-2.5">
        <h2 className="text-base font-bold text-slate-900">{t('In real danger? Call now')}</h2>
        <div className="grid grid-cols-2 gap-4">
          {HOTLINES.map(({ number, label, className }) => (
            <a
              key={number}
              href={`tel:${number}`}
              className={`flex items-center justify-center gap-3 rounded-2xl px-3 py-3.5 text-white transition ${className}`}
            >
              <PhoneCall className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-2xl font-extrabold leading-tight">{number}</span>
                <span className="block text-sm font-semibold">{t(label)}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {loading && <Loading label="Loading your reports..." />}
      {error && <LoadError message={error} onRetry={reload} />}
      {latest && (
        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-slate-900">{t('My latest report')}</h2>
          <ReportCard report={latest} />
        </section>
      )}
    </>
  );
}

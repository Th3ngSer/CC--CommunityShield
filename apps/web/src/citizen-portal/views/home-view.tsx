'use client';

import {
  Ambulance,
  BellRing,
  ChevronRight,
  ClipboardCheck,
  FireExtinguisher,
  Map as MapIcon,
  MapPin,
  Siren,
  TriangleAlert,
} from 'lucide-react';
import Link from 'next/link';

import { USE_MOCK } from '../api/report-api';
import { FloodScene } from '../components/flood-scene';
import { Empty, LoadError, Loading } from '../components/load-state';
import { SampleTag } from '../components/page-title';
import { ReportCard } from '../components/report-card';
import { useReports } from '../hooks/use-reports';
import { useTranslation } from '../hooks/use-translation';
import { sampleWarning } from '../lib/mock-data';

const HOTLINES = [
  { number: '118', label: 'Fire', icon: FireExtinguisher },
  { number: '119', label: 'Ambulance', icon: Ambulance },
] as const;

const HOW_IT_WORKS = [
  { title: 'Send report', text: 'Say what you see and where it is.', icon: MapPin },
  {
    title: 'An administrator checks it',
    text: 'They confirm the report or explain why not.',
    icon: ClipboardCheck,
  },
  { title: 'Follow the progress', text: 'See each update in My Reports.', icon: BellRing },
] as const;

const LATEST_COUNT = 3;

function FloodWarning() {
  const { t, sample } = useTranslation();
  return (
    <Link
      href="/citizen/map"
      className="flex items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 transition-colors hover:border-red-400 sm:px-5"
    >
      <TriangleAlert className="h-6 w-6 shrink-0 self-start text-red-700" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-red-700">
          {t('Flood warning')} <SampleTag />
        </span>
        <span className="mt-0.5 block text-base font-semibold text-slate-900">
          {sample(sampleWarning.title)}
        </span>
        <span className="block text-sm text-slate-700">{sample(sampleWarning.message)}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
    </Link>
  );
}

function Hotlines() {
  const { t } = useTranslation();
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900">{t('In real danger? Call now')}</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-1">
        {HOTLINES.map(({ number, label, icon: Icon }) => (
          <a
            key={number}
            href={`tel:${number}`}
            className="flex flex-col items-start gap-3 rounded-xl bg-red-50 p-4 transition-colors hover:bg-red-100 sm:flex-row sm:items-center"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-bold leading-tight tabular-nums text-slate-900">
                {number}
              </span>
              <span className="block text-sm text-slate-700">{t(label)}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const { t } = useTranslation();
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900">{t('How it works')}</h2>
      <ol className="mt-4 grid gap-5 sm:grid-cols-3 sm:gap-6">
        {HOW_IT_WORKS.map(({ title, text, icon: Icon }, index) => (
          <li key={title} className="flex gap-4 sm:flex-col">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-800">
              <Icon className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-slate-900">
                {index + 1}. {t(title)}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{t(text)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function HomeView() {
  const { t } = useTranslation();
  const { data: reports, error, loading, reload } = useReports();

  return (
    <>
      <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0B3358] to-[#0E6A8F]">
        <FloodScene className="absolute inset-0 h-full w-full" />
        <div className="relative px-5 py-10 sm:px-10 sm:py-16">
          <h2 className="text-2xl font-bold leading-tight text-white sm:text-4xl">
            {t('Is there a flood near you?')}
          </h2>
          <p className="mt-2 text-base text-sky-100 sm:text-lg">
            {t('It only takes a few short steps.')}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/citizen/reports"
              className="flex items-center justify-center gap-2.5 rounded-lg bg-red-600 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-red-700"
            >
              <Siren className="h-5 w-5 shrink-0" aria-hidden="true" />
              {t('Report now')}
            </Link>
            <Link
              href="/citizen/map"
              className="flex items-center justify-center gap-2.5 rounded-lg bg-white px-6 py-3.5 text-base font-semibold text-slate-900 transition-colors hover:bg-sky-100"
            >
              <MapIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {t('See the flood map')}
            </Link>
          </div>
        </div>
      </section>

      {USE_MOCK && <FloodWarning />}
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <Hotlines />
        <HowItWorks />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">{t('My latest reports')}</h2>
          <Link
            href="/citizen/my-reports"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            {t('View all')}
          </Link>
        </div>
        {loading && <Loading label="Loading your reports..." />}
        {error && <LoadError message={error} onRetry={reload} />}
        {reports?.length === 0 && <Empty message="You have not sent any reports yet." />}
        {reports && reports.length > 0 && (
          <ul className="space-y-3">
            {reports.slice(0, LATEST_COUNT).map((report) => (
              <li key={report.id}>
                <ReportCard report={report} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

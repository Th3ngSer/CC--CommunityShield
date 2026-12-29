'use client';

import { Siren } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { Empty, LoadError, Loading } from '../components/load-state';
import { ReportCard } from '../components/report-card';
import { useReports } from '../hooks/use-reports';
import { useTranslation } from '../hooks/use-translation';
import { isOpen } from '../lib/report-utils';
import type { CitizenReport } from '../types/report.types';

const FILTERS: { label: 'All' | 'Active' | 'Finished'; matches: (r: CitizenReport) => boolean }[] =
  [
    { label: 'All', matches: () => true },
    { label: 'Active', matches: isOpen },
    { label: 'Finished', matches: (report) => !isOpen(report) },
  ];

export function MyReportsView() {
  const { t } = useTranslation();
  const { data: reports, error, loading, reload } = useReports();
  const [selected, setSelected] = useState<string>('All');
  const matches = FILTERS.find(({ label }) => label === selected)?.matches;
  const visible = matches ? (reports ?? []).filter(matches) : [];

  return (
    <>
      <section className="flex flex-col gap-5 rounded-2xl bg-linear-to-r from-[#0B3358] to-[#0E6A8F] px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <h2 className="text-2xl font-bold leading-tight text-white">
            {t('Follow the progress')}
          </h2>
          <p className="mt-1.5 text-base text-sky-100">
            {t('See what is happening with each report you sent.')}
          </p>
        </div>
        <Link
          href="/citizen/reports"
          className="flex shrink-0 items-center justify-center gap-2.5 rounded-lg bg-red-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-red-700"
        >
          <Siren className="h-5 w-5 shrink-0" aria-hidden="true" />
          {t('Report now')}
        </Link>
      </section>

      {reports && reports.length > 0 && (
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:inline-grid">
          {FILTERS.map(({ label, matches: count }) => (
            <button
              key={label}
              type="button"
              aria-pressed={selected === label}
              onClick={() => setSelected(label)}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold transition-colors sm:px-5 ${
                selected === label ? 'bg-blue-700 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t(label)}
              <span
                className={`min-w-6 rounded-full px-1.5 text-center text-xs leading-5! tabular-nums ${
                  selected === label ? 'bg-white text-blue-800' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {reports.filter(count).length}
              </span>
            </button>
          ))}
        </div>
      )}

      {loading && <Loading label="Loading your reports..." />}
      {error && <LoadError message={error} onRetry={reload} />}
      {reports?.length === 0 && <Empty message="You have not sent any reports yet." />}
      {reports && reports.length > 0 && visible.length === 0 && (
        <Empty message="No reports here." />
      )}
      <ul className="grid gap-4 xl:grid-cols-2">
        {visible.map((report) => (
          <li key={report.id} className="min-w-0">
            <ReportCard report={report} />
          </li>
        ))}
      </ul>
    </>
  );
}

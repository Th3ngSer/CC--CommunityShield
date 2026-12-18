'use client';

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
      {reports && reports.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          {FILTERS.map(({ label, matches: count }) => (
            <button
              key={label}
              type="button"
              aria-pressed={selected === label}
              onClick={() => setSelected(label)}
              className={`cursor-pointer rounded-2xl border-2 p-3 text-center transition ${
                selected === label
                  ? 'border-blue-500 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
              }`}
            >
              <span className="block text-2xl font-extrabold leading-tight">
                {reports.filter(count).length}
              </span>
              <span className="block text-sm font-bold">{t(label)}</span>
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
      <ul className="space-y-3">
        {visible.map((report) => (
          <li key={report.id}>
            <ReportCard report={report} />
          </li>
        ))}
      </ul>
    </>
  );
}

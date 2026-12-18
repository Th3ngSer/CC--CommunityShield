import Link from 'next/link';

import { useTranslation } from '../hooks/use-translation';
import { formatDate } from '../lib/format-date';
import { isOpen, progressStep, reportTitle } from '../lib/report-utils';
import type { CitizenReport } from '../types/report.types';
import { IncidentTypeIcon } from './incident-type-icon';
import { StatusBadge } from './status-badge';

const STEPS = ['Verified', 'Team Assigned', 'Resolved'] as const;

export function ReportCard({ report }: { report: CitizenReport }) {
  const translator = useTranslation();
  const { t, sample } = translator;
  const step = progressStep(report);

  return (
    <Link
      href={`/citizen/my-reports/${report.id}`}
      className="block space-y-3 rounded-2xl border border-slate-200 bg-white shadow-sm p-3.5 transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md motion-reduce:transform-none"
    >
      <span className="flex items-start gap-3">
        <IncidentTypeIcon type={report.type} />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-slate-900">
            {reportTitle(report, translator)}
          </span>
          <span className="block text-xs text-slate-600">
            {formatDate(report.createdAt, translator)}
          </span>
        </span>
        <StatusBadge status={report.status} />
      </span>

      {isOpen(report) ? (
        <span className="block space-y-1.5 pt-1">
          <span className="grid grid-cols-3 gap-1.5" aria-hidden="true">
            {STEPS.map((label, index) => (
              <span
                key={label}
                className={`h-2 rounded-full ${index < step ? 'bg-blue-600' : 'bg-slate-200'}`}
              />
            ))}
          </span>
          <span className="grid grid-cols-3 text-center text-xs" aria-hidden="true">
            {STEPS.map((label, index) => (
              <span
                key={label}
                className={index === step - 1 ? 'font-bold text-blue-700' : 'text-slate-600'}
              >
                {t(label)}
              </span>
            ))}
          </span>
        </span>
      ) : (
        <span className="line-clamp-2 text-sm leading-relaxed text-slate-600">
          {sample(report.description)}
        </span>
      )}
    </Link>
  );
}

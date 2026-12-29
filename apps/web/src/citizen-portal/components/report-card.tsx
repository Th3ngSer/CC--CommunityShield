import { Check, ChevronRight, CircleCheck, CircleX } from 'lucide-react';
import Link from 'next/link';

import { useTranslation } from '../hooks/use-translation';
import { formatDate } from '../lib/format-date';
import { formatLocation } from '../lib/format-location';
import { isOpen, progressStep, shortId, STATUS_INFO } from '../lib/report-utils';
import type { CitizenReport } from '../types/report.types';
import { IncidentTypeIcon } from './incident-type-icon';
import { StatusBadge } from './status-badge';

const STEPS = ['Submitted', 'Verified', 'Team Assigned', 'Resolved'] as const;

/** Hidden from screen readers, because the status badge says the same. */
function Progress({ current }: { current: number }) {
  const { t } = useTranslation();
  return (
    <span className="isolate grid grid-cols-4" aria-hidden="true">
      {STEPS.map((label, index) => {
        const reached = index <= current;
        return (
          <span key={label} className="relative flex flex-col items-center gap-1.5 text-center">
            {index > 0 && (
              <span
                className={`absolute right-1/2 top-2.5 h-0.5 w-full -translate-y-1/2 ${
                  reached ? 'bg-blue-700' : 'bg-slate-200'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full ${
                reached ? 'bg-blue-700 text-white' : 'border-2 border-slate-300 bg-white'
              } ${index === current ? 'ring-4 ring-blue-100' : ''}`}
            >
              {reached && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span
              className={`px-0.5 text-xs ${
                index === current ? 'font-semibold text-blue-800' : 'text-slate-600'
              }`}
            >
              {t(label)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** How a finished report ended, with the reason when one was given. */
function Outcome({ report }: { report: CitizenReport }) {
  const { t, sample } = useTranslation();
  const resolved = report.status === 'RESOLVED';
  const Icon = resolved ? CircleCheck : CircleX;
  const note = report.history?.find(({ status }) => status === report.status)?.note;
  return (
    <span className="flex gap-2.5 text-sm text-slate-700">
      <Icon
        className={`mt-0.5 h-5 w-5 shrink-0 ${resolved ? 'text-emerald-700' : 'text-red-700'}`}
        aria-hidden="true"
      />
      <span className="min-w-0 break-words">
        {note ? sample(note) : t(STATUS_INFO[report.status].message)}
      </span>
    </span>
  );
}

export function ReportCard({ report }: { report: CitizenReport }) {
  const translator = useTranslation();
  const { t, sample } = translator;

  return (
    <Link
      href={`/citizen/my-reports/${report.id}`}
      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white transition hover:border-blue-300 hover:shadow-md"
    >
      <span className="flex flex-1 items-start gap-3.5 p-4 sm:p-5">
        <IncidentTypeIcon type={report.type} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="text-sm font-medium text-slate-600">{t(report.type ?? 'Flood')}</span>
            <StatusBadge status={report.status} />
          </span>
          <span className="mt-1 block break-words text-base font-semibold text-slate-900">
            {formatLocation(report, translator)}
          </span>
          <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">
            {sample(report.description)}
          </span>
          <span className="mt-2 flex flex-wrap gap-x-3 text-xs text-slate-600">
            <span>{formatDate(report.createdAt, translator)}</span>
            <span>{shortId(report.id)}</span>
          </span>
        </span>
        <ChevronRight
          className="h-5 w-5 shrink-0 self-center text-slate-400 transition-colors group-hover:text-blue-700"
          aria-hidden="true"
        />
      </span>
      <span className="block border-t border-slate-100 px-4 py-4 sm:px-5">
        {isOpen(report) ? <Progress current={progressStep(report)} /> : <Outcome report={report} />}
      </span>
    </Link>
  );
}

import { Check } from 'lucide-react';

import { useTranslation } from '../hooks/use-translation';
import { formatDate } from '../lib/format-date';
import { buildTimeline, STATUS_INFO } from '../lib/report-utils';
import type { CitizenReport } from '../types/report.types';

const STATE_CLASS = {
  done: 'border-emerald-500 bg-emerald-100 text-emerald-700',
  current: 'border-[#1D6FE8] bg-[#1D6FE8] text-white',
  upcoming: 'border-slate-300 text-transparent',
} as const;

export function StatusTimeline({ report }: { report: CitizenReport }) {
  const translator = useTranslation();
  const { t, sample } = translator;

  return (
    <ol className="space-y-5">
      {buildTimeline(report).map(({ status, state, at, note }) => (
        <li
          key={status}
          className="flex gap-3"
          aria-current={state === 'current' ? 'step' : undefined}
        >
          <span
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${STATE_CLASS[state]}`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 text-sm">
            <p className={state === 'upcoming' ? 'text-slate-600' : 'font-bold text-slate-900'}>
              {t(STATUS_INFO[status].label)}
              {state === 'upcoming' && <span className="sr-only"> {t('(not reached yet)')}</span>}
            </p>
            {at && <p className="text-sm text-slate-600">{formatDate(at, translator)}</p>}
            {state === 'current' && (
              <p className="mt-1 text-slate-600">{t(STATUS_INFO[status].message)}</p>
            )}
            {note && (
              <p className="mt-1 text-slate-600">{t('Note: {note}', { note: sample(note) })}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

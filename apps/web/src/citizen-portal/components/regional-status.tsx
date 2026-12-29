import { House, Timer, Waves } from 'lucide-react';

import { useTranslation } from '../hooks/use-translation';
import { sampleRegionalStatus } from '../lib/mock-data';

/** In the same order as `sampleRegionalStatus`. */
const ICONS = [Waves, House, Timer];

/** River level, shelters and response time. Sample data only. */
export function RegionalStatus() {
  const { sample } = useTranslation();
  return (
    <dl className="grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {sampleRegionalStatus.map(({ label, value, note, noteClass }, index) => {
        const Icon = ICONS[index] ?? Waves;
        return (
          <div key={label} className="flex items-center gap-4 p-3 sm:p-5">
            <span
              className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-lg sm:flex ${noteClass}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-slate-600 sm:text-sm">{sample(label)}</dt>
              <dd className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="text-xl font-bold leading-tight tabular-nums text-slate-900 sm:text-2xl">
                  {sample(value)}
                </span>
                <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${noteClass}`}>
                  {sample(note)}
                </span>
              </dd>
            </div>
          </div>
        );
      })}
    </dl>
  );
}

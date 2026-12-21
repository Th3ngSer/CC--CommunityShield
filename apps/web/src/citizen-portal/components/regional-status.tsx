import { useTranslation } from '../hooks/use-translation';
import { sampleRegionalStatus } from '../lib/mock-data';

/** River level, shelters and response time. Sample data only. */
export function RegionalStatus() {
  const { sample } = useTranslation();
  return (
    <dl className="grid grid-cols-3 gap-2.5">
      {sampleRegionalStatus.map(({ label, value, note, noteClass }) => (
        <div key={label} className={`rounded-xl p-3 ${noteClass}`}>
          <dt className="text-xs font-medium text-slate-700">{sample(label)}</dt>
          <dd className="mt-1 text-xl font-extrabold text-slate-900">{sample(value)}</dd>
          <dd className="text-xs font-bold">{sample(note)}</dd>
        </div>
      ))}
    </dl>
  );
}

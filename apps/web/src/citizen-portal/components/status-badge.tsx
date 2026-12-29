import type { IncidentStatus } from '@communityshield/contracts';

import { useTranslation } from '../hooks/use-translation';
import { STATUS_INFO } from '../lib/report-utils';

export function StatusBadge({ status }: { status: IncidentStatus }) {
  const { t } = useTranslation();
  const { label, badgeClass } = STATUS_INFO[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-semibold ${badgeClass}`}
    >
      {t(label)}
    </span>
  );
}

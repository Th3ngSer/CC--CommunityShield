import type { ReactNode } from 'react';

import { useTranslation } from '../hooks/use-translation';

interface PageTitleProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageTitle({ title, subtitle, action }: PageTitleProps) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <h2 className="text-xl font-extrabold leading-tight text-slate-900">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SampleTag() {
  const { t } = useTranslation();
  return (
    <span className="shrink-0 rounded-full border border-slate-300 bg-white px-2 py-0.5 text-xs font-medium text-slate-600">
      {t('Sample data')}
    </span>
  );
}

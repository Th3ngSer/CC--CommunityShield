import { Inbox, Loader2 } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';
import { useTranslation } from '../hooks/use-translation';
import type { Message } from '../lib/translate';

export function Loading({ label }: { label: Message }) {
  const { t } = useTranslation();
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 py-10 text-sm text-slate-600"
    >
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      {t(label)}
    </p>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t, error } = useTranslation();
  return (
    <div role="alert" className="space-y-3 py-8 text-center">
      <p className="text-sm text-red-700">{error(message)}</p>
      <Button onClick={onRetry}>{t('Try again')}</Button>
    </div>
  );
}

export function Empty({ message }: { message: Message }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-700">
        <Inbox className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="text-sm text-slate-600">{t(message)}</p>
    </div>
  );
}

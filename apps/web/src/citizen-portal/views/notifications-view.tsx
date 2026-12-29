'use client';

import { CircleCheckBig, CloudRain, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import Link from 'next/link';

import { Empty, LoadError, Loading } from '../components/load-state';
import { useNotifications } from '../hooks/use-notifications';
import { useTranslation } from '../hooks/use-translation';
import { formatDate } from '../lib/format-date';
import type { CitizenNotification } from '../types/notification.types';

const STYLE: Record<CitizenNotification['severity'], { icon: LucideIcon; className: string }> = {
  critical: { icon: TriangleAlert, className: 'bg-red-600 text-white' },
  warning: { icon: CloudRain, className: 'bg-amber-100 text-amber-800' },
  info: { icon: Info, className: 'bg-blue-100 text-blue-700' },
  success: { icon: CircleCheckBig, className: 'bg-emerald-100 text-emerald-700' },
};

function cardClass({ severity, unread }: CitizenNotification): string {
  const base =
    'flex w-full gap-3.5 rounded-xl border p-4 text-left transition-colors hover:border-slate-400';
  if (severity === 'critical') return `${base} border-red-200 bg-red-50`;
  return `${base} ${unread ? 'border-blue-300 bg-blue-50/60' : 'border-slate-200 bg-white'}`;
}

function NotificationBody({ item }: { item: CitizenNotification }) {
  const translator = useTranslation();
  const { t } = translator;
  const { icon: Icon, className } = STYLE[item.severity];

  return (
    <>
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${className}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex flex-wrap items-center justify-between gap-x-2">
          <span className="text-xs font-bold text-slate-700">{t(item.badge)}</span>
          <span className="flex items-center gap-1.5 text-xs text-slate-600">
            {formatDate(item.at, translator)}
            {item.unread && (
              <span className="h-2 w-2 rounded-full bg-blue-700">
                <span className="sr-only">{t('unread')}</span>
              </span>
            )}
          </span>
        </span>
        <span className="block text-sm font-bold text-slate-900">{item.title}</span>
        <span className="block text-sm leading-relaxed text-slate-600">{item.message}</span>
      </span>
    </>
  );
}

export function NotificationsView() {
  const { t } = useTranslation();
  const { notifications, unreadCount, loading, error, reload, markRead } = useNotifications();

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-900">{t('Emergency & Report Updates')}</h2>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markRead(notifications.map(({ id }) => id))}
            className="cursor-pointer text-sm font-semibold text-blue-700 hover:text-slate-900"
          >
            {t('Mark all as read')}
          </button>
        )}
      </div>
      {loading && <Loading label="Loading updates..." />}
      {error && <LoadError message={error} onRetry={reload} />}
      {!loading && !error && notifications.length === 0 && <Empty message="No updates yet." />}
      <ul className="space-y-2.5">
        {notifications.map((item) => (
          <li key={item.id}>
            {item.reportId ? (
              <Link
                href={`/citizen/my-reports/${item.reportId}`}
                onClick={() => markRead([item.id])}
                className={cardClass(item)}
              >
                <NotificationBody item={item} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => markRead([item.id])}
                className={`${cardClass(item)} cursor-pointer`}
              >
                <NotificationBody item={item} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

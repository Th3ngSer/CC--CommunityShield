'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { USE_MOCK } from '../api/report-api';
import { loadReadIds, saveReadIds } from '../api/notification-api';
import { useReports } from './use-reports';
import { useSettings } from './use-settings';
import { useTranslation } from './use-translation';
import { sampleAlerts } from '../lib/mock-data';
import { buildNotifications } from '../lib/report-utils';
import type { CitizenNotification } from '../types/notification.types';

interface NotificationsValue {
  notifications: CitizenNotification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  reload: () => void;
  markRead: (ids: string[]) => void;
}

const NotificationsContext = createContext<NotificationsValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  // Check for status changes whenever the citizen opens another page.
  const { data, loading, error, reload } = useReports(usePathname());
  // Empty until the reports load in the browser, so server HTML never differs.
  const [readIds, setReadIds] = useState<string[] | null>(null);

  const { floodWarnings, reportUpdates } = useSettings().settings;
  const translator = useTranslation();

  const value = useMemo(() => {
    const ids = readIds ?? (data ? loadReadIds() : []);
    const notifications = buildNotifications(
      reportUpdates ? (data ?? []) : [],
      ids,
      USE_MOCK && floodWarnings && data ? sampleAlerts : [],
      translator,
    );
    return {
      notifications,
      unreadCount: notifications.filter((item) => item.unread).length,
      loading,
      error,
      reload,
      markRead: (newIds: string[]) => {
        const next = [...new Set([...ids, ...newIds])];
        saveReadIds(next);
        setReadIds(next);
      },
    };
  }, [data, loading, error, reload, readIds, floodWarnings, reportUpdates, translator]);

  return <NotificationsContext value={value}>{children}</NotificationsContext>;
}

export function useNotifications(): NotificationsValue {
  const value = useContext(NotificationsContext);
  if (!value) throw new Error('useNotifications must be used inside NotificationsProvider');
  return value;
}

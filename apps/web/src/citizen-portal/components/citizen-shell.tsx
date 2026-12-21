'use client';

import type { ReactNode } from 'react';

import { USE_MOCK } from '../api/report-api';
import { NotificationsProvider } from '../hooks/use-notifications';
import { useTranslation } from '../hooks/use-translation';
import { CitizenHeader } from './citizen-header';
import { CitizenSidebar } from './citizen-sidebar';
import { CitizenTabBar } from './citizen-tab-bar';

export function CitizenShell({ children }: { children: ReactNode }) {
  const { language, t } = useTranslation();

  return (
    <NotificationsProvider>
      <div
        lang={language === 'KH' ? 'km' : 'en'}
        className="citizen-portal flex min-h-screen bg-[#F3F8FE] pb-24 text-slate-900 lg:pb-0"
      >
        <CitizenSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <CitizenHeader />
          <div className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-5 sm:px-6">
            {children}
          </div>
          <p className="px-4 py-3 text-center text-xs text-slate-600">
            {t(
              'Academic prototype. Not an official emergency service: sending a report does not call real help.',
            )}
            {USE_MOCK && ` ${t('Demo data resets when you reload.')}`}
          </p>
        </div>
        <CitizenTabBar />
      </div>
    </NotificationsProvider>
  );
}

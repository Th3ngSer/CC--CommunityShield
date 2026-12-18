'use client';

import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { fetchCurrentUser, logout } from '@/auth/api/auth-api';
import { USE_MOCK } from '../api/report-api';
import { ERROR_CLASS } from '../components/form-styles';
import { LoadError, Loading } from '../components/load-state';
import { SampleTag } from '../components/page-title';
import { Panel } from '../components/panel';
import { useLoad } from '../hooks/use-reports';
import { useSettings } from '../hooks/use-settings';
import { useTranslation } from '../hooks/use-translation';
import { formatDate } from '../lib/format-date';

// The API user has no phone or emergency contact, so these show in demo mode only.
const SAMPLE_CONTACTS = [
  { label: 'Mobile Phone', value: '+855 12 345 678' },
  { label: 'Emergency Contact', value: 'Dara Sok (Family)' },
] as const;

const ALERT_SETTINGS = [
  {
    key: 'floodWarnings',
    title: 'Flood & River Warnings',
    text: 'Show area alerts in Notifications',
  },
  {
    key: 'reportUpdates',
    title: 'Report Status Updates',
    text: 'Show status changes in Notifications',
  },
] as const;

function initials(name: string): string {
  const words = name.trim().split(/\s+/).slice(0, 2);
  return words.map((word) => word.charAt(0).toUpperCase()).join('');
}

export function ProfileView() {
  const router = useRouter();
  const translator = useTranslation();
  const { t, sample } = translator;
  const { data: user, error, loading, reload } = useLoad(fetchCurrentUser);
  const { settings, update } = useSettings();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(null);
    try {
      await logout();
      router.push('/citizen/login');
    } catch (err) {
      setSignOutError(err instanceof Error ? err.message : 'Sign out failed. Try again.');
      setSigningOut(false);
    }
  };

  if (loading) return <Loading label="Loading your profile..." />;
  if (error || !user) {
    return <LoadError message={error ?? 'Your profile is not available.'} onRetry={reload} />;
  }

  const contacts = [
    { label: 'Email', value: user.email } as const,
    ...(USE_MOCK ? SAMPLE_CONTACTS : []),
  ];

  return (
    <>
      <section className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#1D6FE8] bg-blue-100 font-extrabold text-blue-700"
        >
          {initials(sample(user.displayName))}
        </span>
        <div className="min-w-0">
          <h2 className="break-words text-base font-extrabold leading-tight text-slate-900">
            {sample(user.displayName)}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {t('Member since {date}', { date: formatDate(user.createdAt, translator) })}
          </p>
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title={t('Contact Information')} action={USE_MOCK && <SampleTag />}>
          <dl className="divide-y divide-slate-200 text-sm">
            {contacts.map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between gap-3 py-2">
                <dt className="text-slate-600">{t(label)}</dt>
                <dd className="min-w-0 break-words text-right font-bold text-slate-900">
                  {sample(value)}
                </dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 pt-2">
              <dt className="text-slate-600">{t('Preferred Language')}</dt>
              <dd>
                <button
                  type="button"
                  onClick={() => update({ language: settings.language === 'EN' ? 'KH' : 'EN' })}
                  className="cursor-pointer font-bold text-blue-700 hover:underline"
                >
                  {settings.language === 'EN' ? 'English | ខ្មែរ' : 'ខ្មែរ | English'}
                </button>
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel title={t('Alert Preferences')}>
          <div className="divide-y divide-slate-200">
            {ALERT_SETTINGS.map(({ key, title, text }) => (
              <button
                key={key}
                type="button"
                role="switch"
                aria-checked={settings[key]}
                onClick={() => update({ [key]: !settings[key] })}
                className="flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left"
              >
                <span>
                  <span className="block text-sm font-bold text-slate-900">{t(title)}</span>
                  <span className="block text-xs text-slate-600">{t(text)}</span>
                </span>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    settings[key]
                      ? 'border-[#1D6FE8] bg-[#1D6FE8] text-white'
                      : 'border-slate-300 bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </Panel>
      </div>

      <button
        type="button"
        disabled={signingOut}
        onClick={() => void handleSignOut()}
        className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50 sm:w-auto"
      >
        {t(signingOut ? 'Signing out...' : 'Sign out')}
      </button>
      {signOutError && (
        <p role="alert" className={ERROR_CLASS}>
          {translator.error(signOutError)}
        </p>
      )}
    </>
  );
}

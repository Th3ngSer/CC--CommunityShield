'use client';

import {
  CloudRain,
  ClipboardList,
  LogOut,
  Mail,
  Pencil,
  Phone,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { logout } from '@/auth/api/auth-api';
import { CAN_EDIT_PROFILE, fetchProfile, saveProfile } from '../api/profile-api';
import { USE_MOCK } from '../api/report-api';
import { ERROR_CLASS } from '../components/form-styles';
import { LoadError, Loading } from '../components/load-state';
import { SampleTag } from '../components/page-title';
import { Panel } from '../components/panel';
import { ProfileForm } from '../components/profile-form';
import { useLoad } from '../hooks/use-reports';
import { useSettings } from '../hooks/use-settings';
import { useTranslation } from '../hooks/use-translation';
import { formatDay } from '../lib/format-date';
import type { Language } from '../lib/translate';
import type { ProfileValues } from '../types/profile.types';

const ALERT_SETTINGS = [
  {
    key: 'floodWarnings',
    title: 'Flood & River Warnings',
    text: 'Show area alerts in Notifications',
    icon: CloudRain,
  },
  {
    key: 'reportUpdates',
    title: 'Report Status Updates',
    text: 'Show status changes in Notifications',
    icon: ClipboardList,
  },
] as const;

const LANGUAGES: { value: Language; name: string; lang: string }[] = [
  { value: 'KH', name: 'ខ្មែរ', lang: 'km' },
  { value: 'EN', name: 'English', lang: 'en' },
];

function RowIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/).slice(0, 2);
  return words.map((word) => word.charAt(0).toUpperCase()).join('');
}

export function ProfileView() {
  const router = useRouter();
  const translator = useTranslation();
  const { t, sample } = translator;
  const { data: user, error, loading, reload } = useLoad(fetchProfile);
  const { settings, update } = useSettings();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const [mode, setMode] = useState<'view' | 'edit' | 'saved'>('view');
  const editButton = useRef<HTMLButtonElement>(null);

  const closeForm = (next: 'view' | 'saved') => {
    setMode(next);
    editButton.current?.focus();
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(null);
    try {
      await logout();
      router.push('/login');
    } catch (err) {
      setSignOutError(err instanceof Error ? err.message : 'Sign out failed. Try again.');
      setSigningOut(false);
    }
  };

  if (loading) return <Loading label="Loading your profile..." />;
  if (error || !user) {
    return <LoadError message={error ?? 'Your profile is not available.'} onRetry={reload} />;
  }

  const handleSave = (values: ProfileValues) => {
    saveProfile(user.id, values);
    reload();
    closeForm('saved');
  };

  const contacts = [
    { label: 'Email', value: user.email, icon: Mail } as const,
    ...(USE_MOCK
      ? ([
          { label: 'Mobile Phone', value: user.phone, icon: Phone },
          { label: 'Emergency Contact', value: user.emergencyContact, icon: UsersRound },
        ] as const)
      : []),
  ];

  return (
    <>
      <section className="flex flex-wrap items-center gap-4 rounded-2xl bg-linear-to-r from-[#0B3358] to-[#0E6A8F] px-5 py-6 sm:gap-6 sm:px-8 sm:py-8">
        <span
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-xl font-bold text-[#0B3358] sm:h-20 sm:w-20 sm:text-2xl"
        >
          {initials(sample(user.displayName))}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-bold leading-tight text-white sm:text-2xl">
            {sample(user.displayName)}
          </h2>
          <p className="mt-1 text-sm text-sky-100 sm:text-base">
            {t('Member since {date}', { date: formatDay(user.createdAt, translator) })}
          </p>
        </div>
        {CAN_EDIT_PROFILE && (
          <button
            ref={editButton}
            type="button"
            aria-expanded={mode === 'edit'}
            onClick={() => setMode('edit')}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-white px-6 py-3 text-base font-semibold text-slate-900 transition-colors hover:bg-sky-100 sm:w-auto"
          >
            <Pencil className="h-5 w-5 shrink-0" aria-hidden="true" />
            {t('Edit profile')}
          </button>
        )}
      </section>

      {mode === 'saved' && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {t('Your profile was updated.')}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel
          title={t(mode === 'edit' ? 'Edit profile' : 'Contact Information')}
          action={USE_MOCK && <SampleTag />}
        >
          {mode === 'edit' ? (
            <ProfileForm profile={user} onSave={handleSave} onCancel={() => closeForm('view')} />
          ) : (
            <dl className="divide-y divide-slate-200">
              {contacts.map(({ label, value, icon }) => (
                <div key={label} className="flex items-center gap-3.5 py-3.5 last:pb-0">
                  <RowIcon icon={icon} />
                  <div className="min-w-0">
                    <dt className="text-sm text-slate-600">{t(label)}</dt>
                    <dd className="break-words text-base font-semibold text-slate-900">
                      {value ? sample(value) : t('Not added')}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title={t('Alert Preferences')}>
            <div className="divide-y divide-slate-200">
              {ALERT_SETTINGS.map(({ key, title, text, icon }) => (
                <button
                  key={key}
                  type="button"
                  role="switch"
                  aria-checked={settings[key]}
                  onClick={() => update({ [key]: !settings[key] })}
                  className="flex w-full cursor-pointer items-center gap-3.5 py-3.5 text-left last:pb-0"
                >
                  <RowIcon icon={icon} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-slate-900">{t(title)}</span>
                    <span className="block text-sm text-slate-600">{t(text)}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                      settings[key] ? 'justify-end bg-blue-700' : 'justify-start bg-slate-400'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full bg-white" />
                  </span>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title={t('Preferred Language')}>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 p-1">
              {LANGUAGES.map(({ value, name, lang }) => (
                <button
                  key={value}
                  type="button"
                  lang={lang}
                  aria-pressed={settings.language === value}
                  onClick={() => update({ language: value })}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    settings.language === value
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-6">
        <button
          type="button"
          disabled={signingOut}
          onClick={() => void handleSignOut()}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 transition-colors hover:border-red-600 hover:text-red-700 disabled:opacity-50 sm:w-auto"
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
          {t(signingOut ? 'Signing out...' : 'Sign out')}
        </button>
        {signOutError && (
          <p role="alert" className={ERROR_CLASS}>
            {translator.error(signOutError)}
          </p>
        )}
      </div>
    </>
  );
}

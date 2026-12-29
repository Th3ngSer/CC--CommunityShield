'use client';

import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Info,
  Map as MapIcon,
  SlidersHorizontal,
} from 'lucide-react';

import { version as appVersion } from '../../../package.json';
import { USE_MOCK } from '../api/api';
import {
  DEFAULT_ADMIN_SETTINGS,
  MAP_STATUS_GROUPS,
  MAP_ZOOM_OPTIONS,
  NOTIFICATION_TOPICS,
  PAGE_SIZE_OPTIONS,
  saveAdminSettings,
  useAdminSettings,
  type AdminSettings,
  type MapStatusGroup,
} from '../hooks/use-admin-settings';
import { useApiHealth } from '../hooks/use-api-health';
import { useIncidents, useResponders } from '../hooks/use-incidents';

const TABS = [
  { id: 'notifications', label: 'Notification Settings', icon: Bell },
  { id: 'map', label: 'Map Preferences', icon: MapIcon },
  { id: 'display', label: 'Display', icon: SlidersHorizontal },
  { id: 'system', label: 'System Information', icon: Info },
] as const;

type TabId = (typeof TABS)[number]['id'];

const REPOSITORY_URL = 'https://github.com/Th3ngSer/CC--CommunityShield';

const cardClass = 'rounded-xl border border-slate-200 bg-white';
const selectClass =
  'w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-8 text-[12px] text-slate-900 focus:border-[#2589F5] focus:outline-none';

export function SettingsView() {
  const [activeTab, setActiveTab] = useState<TabId>('notifications');
  const settings = useAdminSettings();
  // Unsaved edits; null means the form shows the saved settings.
  const [draft, setDraft] = useState<AdminSettings | null>(null);
  const [saved, setSaved] = useState(false);

  const form = draft ?? settings;
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(settings);
  const active = TABS.find((tab) => tab.id === activeTab) ?? TABS[0];

  function update(changes: Partial<AdminSettings>) {
    setDraft({ ...form, ...changes });
    setSaved(false);
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    saveAdminSettings(form);
    setDraft(null);
    setSaved(true);
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <nav className={`${cardClass} h-fit space-y-1 p-2.5 lg:col-span-3`}>
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={selected ? 'page' : undefined}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[12px] font-medium transition-colors ${
                selected
                  ? 'border-[#2589F5]/45 bg-blue-50 text-slate-900'
                  : 'border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${selected ? 'text-blue-600' : 'text-slate-500'}`}
              />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <section className={`${cardClass} space-y-5 p-5 lg:col-span-9`}>
        <h2 className="text-[16px] font-bold text-slate-900">{active.label}</h2>

        {activeTab === 'system' ? (
          <SystemInfo />
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <p className="-mt-3 text-[12px] text-slate-500">
              Preferences are saved in this browser only.
            </p>

            {activeTab === 'notifications' && <NotificationFields form={form} update={update} />}
            {activeTab === 'map' && <MapFields form={form} update={update} />}
            {activeTab === 'display' && <DisplayFields form={form} update={update} />}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
              {saved && !dirty ? (
                <span className="flex items-center gap-1.5 text-[12px] text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Preferences saved.
                </span>
              ) : (
                <span className="text-[11px] text-slate-500">
                  {dirty ? 'You have unsaved changes.' : 'No changes.'}
                </span>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(DEFAULT_ADMIN_SETTINGS);
                    setSaved(false);
                  }}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-medium text-slate-700 hover:text-slate-900"
                >
                  Restore defaults
                </button>
                <button
                  type="submit"
                  disabled={!dirty}
                  className="cursor-pointer rounded-lg bg-[#1D7DFA] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#166FE0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save changes
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

interface FieldsProps {
  form: AdminSettings;
  update: (changes: Partial<AdminSettings>) => void;
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
      <div>
        <p className="text-[13px] font-semibold text-slate-900">{label}</p>
        <p className="text-[11px] text-slate-500">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
          checked ? 'justify-end bg-[#1D7DFA]' : 'justify-start bg-slate-700'
        }`}
      >
        <span className="h-4 w-4 rounded-full bg-white" />
      </button>
    </div>
  );
}

function SelectField({
  id,
  label,
  hint,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-[11px] font-medium text-slate-700">
        {label}
      </label>
      <div className="relative max-w-72">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={selectClass}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
      </div>
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

function NotificationFields({ form, update }: FieldsProps) {
  return (
    <>
      <p className="text-[12px] text-slate-500">
        Choose which incident updates appear in Notifications and on the notification badge.
      </p>
      {NOTIFICATION_TOPICS.map((topic) => (
        <Toggle
          key={topic.id}
          label={topic.label}
          hint={topic.hint}
          checked={form.notifications[topic.id]}
          onChange={(checked) =>
            update({ notifications: { ...form.notifications, [topic.id]: checked } })
          }
        />
      ))}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
        <p className="text-[13px] font-semibold text-slate-900">Email notifications</p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Demo emails for selected events are sent through Amazon SNS to confirmed test subscribers.
          Subscriptions are managed in the notifications infrastructure, not here.
        </p>
      </div>
    </>
  );
}

function MapFields({ form, update }: FieldsProps) {
  const { incidents } = useIncidents();
  const types = useMemo(
    () =>
      [...new Set(incidents.map((incident) => incident.type))].sort((a, b) => a.localeCompare(b)),
    [incidents],
  );
  // Keep a saved type selectable even if no incident uses it right now.
  const typeOptions = form.mapType === 'All' ? types : [...new Set([...types, form.mapType])];

  return (
    <>
      <p className="text-[12px] text-slate-500">
        How Map Monitoring looks when it opens. You can still change everything on the map.
      </p>
      <Toggle
        label="Show flood-prone zones"
        hint="Highlight flood-prone areas on Map Monitoring."
        checked={form.showFloodZones}
        onChange={(checked) => update({ showFloodZones: checked })}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="map-zoom"
          label="Default zoom level"
          value={form.mapZoom}
          onChange={(value) => update({ mapZoom: Number(value) as AdminSettings['mapZoom'] })}
        >
          {MAP_ZOOM_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="map-status"
          label="Default status filter"
          value={form.mapStatusGroup}
          onChange={(value) => update({ mapStatusGroup: value as MapStatusGroup })}
        >
          {MAP_STATUS_GROUPS.map((group) => (
            <option key={group.id} value={group.id}>
              {group.label}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="map-type"
          label="Default incident type"
          value={form.mapType}
          onChange={(value) => update({ mapType: value })}
        >
          <option value="All">All types</option>
          {typeOptions.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </SelectField>
      </div>
    </>
  );
}

function DisplayFields({ form, update }: FieldsProps) {
  return (
    <SelectField
      id="page-size"
      label="Incidents per page"
      hint="Used by the Incident Management table."
      value={form.incidentsPageSize}
      onChange={(value) =>
        update({ incidentsPageSize: Number(value) as AdminSettings['incidentsPageSize'] })
      }
    >
      {PAGE_SIZE_OPTIONS.map((size) => (
        <option key={size} value={size}>
          {size} rows
        </option>
      ))}
    </SelectField>
  );
}

function SystemInfo() {
  const apiHealth = useApiHealth();
  const { incidents, loading: incidentsLoading } = useIncidents();
  const { responders, loading: respondersLoading } = useResponders();

  const environment = process.env.NODE_ENV === 'production' ? 'Production' : 'Development';

  const rows: { label: string; value: ReactNode; tone?: 'ok' | 'warn' | 'error' }[] = [
    { label: 'Application', value: 'CommunityShield Admin Portal' },
    { label: 'Version', value: appVersion },
    { label: 'Environment', value: environment },
    {
      label: 'API service',
      value:
        apiHealth === 'checking'
          ? 'Checking...'
          : apiHealth === 'ok'
            ? 'Healthy (/api/v1/health)'
            : 'Unreachable (/api/v1/health)',
      tone: apiHealth === 'ok' ? 'ok' : apiHealth === 'error' ? 'error' : undefined,
    },
    {
      label: 'Incident data source',
      value: USE_MOCK
        ? 'Mock data. Set NEXT_PUBLIC_ADMIN_USE_MOCK=false to use the API.'
        : 'Live API',
      tone: USE_MOCK ? 'warn' : 'ok',
    },
    {
      label: 'Incidents loaded',
      value: incidentsLoading ? 'Loading...' : String(incidents.length),
    },
    {
      label: 'Responder teams loaded',
      value: respondersLoading ? 'Loading...' : String(responders.length),
    },
    { label: 'Display timezone', value: 'Asia/Phnom_Penh (ICT, UTC+7)' },
    {
      label: 'Support',
      value: (
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 hover:underline"
        >
          Project repository on GitHub
        </a>
      ),
    },
  ];

  const toneClass = {
    ok: 'text-emerald-700',
    warn: 'text-amber-700',
    error: 'text-red-700',
  };

  return (
    <div className="space-y-3">
      <dl className="m-0 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
          >
            <dt className="text-[12px] text-slate-500">{row.label}</dt>
            <dd
              className={`m-0 text-[12px] font-medium ${
                row.tone ? toneClass[row.tone] : 'text-slate-800'
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-[11px] text-slate-500">
        CommunityShield is an academic prototype, not an official emergency service.
      </p>
    </div>
  );
}

import { createBrowserStore } from '../lib/browser-store';
import type { IncidentStatus } from '../types/types';

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export const MAP_ZOOM_OPTIONS = [
  { value: 0.85, label: 'Whole country' },
  { value: 1, label: 'Standard' },
  { value: 1.15, label: 'Closer' },
  { value: 1.3, label: 'Closest' },
] as const;

export const MAP_STATUS_GROUPS = [
  { id: 'all', label: 'All statuses', statuses: null },
  { id: 'pending', label: 'Pending', statuses: ['SUBMITTED'] },
  { id: 'active', label: 'In response', statuses: ['VERIFIED', 'ASSIGNED', 'IN_PROGRESS'] },
  { id: 'closed', label: 'Closed', statuses: ['RESOLVED', 'REJECTED'] },
] as const satisfies readonly {
  id: string;
  label: string;
  statuses: readonly IncidentStatus[] | null;
}[];

export type MapStatusGroup = (typeof MAP_STATUS_GROUPS)[number]['id'];

/** Which incident statuses produce a notification in the portal. */
export const NOTIFICATION_TOPICS = [
  {
    id: 'newReport',
    label: 'New incident reports',
    hint: 'A citizen submits a report.',
    statuses: ['SUBMITTED'],
  },
  {
    id: 'verified',
    label: 'Verified incidents',
    hint: 'A report is verified and needs a team.',
    statuses: ['VERIFIED'],
  },
  {
    id: 'rejected',
    label: 'Rejected incidents',
    hint: 'A report is rejected.',
    statuses: ['REJECTED'],
  },
  {
    id: 'assignment',
    label: 'Assignments',
    hint: 'A responder team is assigned.',
    statuses: ['ASSIGNED'],
  },
  {
    id: 'progress',
    label: 'Response progress',
    hint: 'A team starts work or resolves the incident.',
    statuses: ['IN_PROGRESS', 'RESOLVED'],
  },
] as const satisfies readonly {
  id: string;
  label: string;
  hint: string;
  statuses: readonly IncidentStatus[];
}[];

export type NotificationTopic = (typeof NOTIFICATION_TOPICS)[number]['id'];

export interface AdminSettings {
  /** Show flood-prone zones when a map first opens. */
  showFloodZones: boolean;
  /** Rows per page in Incident Management. */
  incidentsPageSize: (typeof PAGE_SIZE_OPTIONS)[number];
  /** Zoom Map Monitoring opens at. */
  mapZoom: (typeof MAP_ZOOM_OPTIONS)[number]['value'];
  /** Status tab Map Monitoring opens with. */
  mapStatusGroup: MapStatusGroup;
  /** Incident type Map Monitoring opens with; 'All' for every type. */
  mapType: string;
  /** Notification topics shown in the Notifications page and badges. */
  notifications: Record<NotificationTopic, boolean>;
}

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  showFloodZones: true,
  incidentsPageSize: 10,
  mapZoom: 1,
  mapStatusGroup: 'all',
  mapType: 'All',
  notifications: {
    newReport: true,
    verified: true,
    rejected: true,
    assignment: true,
    progress: true,
  },
};

function pick<T>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function parseSettings(raw: unknown): AdminSettings {
  const value = (raw ?? {}) as Partial<Record<keyof AdminSettings, unknown>>;
  const notifications = (value.notifications ?? {}) as Partial<Record<NotificationTopic, unknown>>;
  const defaults = DEFAULT_ADMIN_SETTINGS;

  return {
    showFloodZones:
      typeof value.showFloodZones === 'boolean' ? value.showFloodZones : defaults.showFloodZones,
    incidentsPageSize: pick(value.incidentsPageSize, PAGE_SIZE_OPTIONS, defaults.incidentsPageSize),
    mapZoom: pick(
      value.mapZoom,
      MAP_ZOOM_OPTIONS.map((option) => option.value),
      defaults.mapZoom,
    ),
    mapStatusGroup: pick(
      value.mapStatusGroup,
      MAP_STATUS_GROUPS.map((group) => group.id),
      defaults.mapStatusGroup,
    ),
    mapType:
      typeof value.mapType === 'string' && value.mapType.trim() ? value.mapType : defaults.mapType,
    notifications: Object.fromEntries(
      NOTIFICATION_TOPICS.map(({ id }) => [
        id,
        typeof notifications[id] === 'boolean' ? notifications[id] : defaults.notifications[id],
      ]),
    ) as Record<NotificationTopic, boolean>,
  };
}

// Preferences are per browser until the API has a settings endpoint.
const settingsStore = createBrowserStore(
  'communityshield.admin.settings',
  DEFAULT_ADMIN_SETTINGS,
  parseSettings,
);

export const useAdminSettings = settingsStore.useValue;
export const saveAdminSettings = settingsStore.write;

/** Statuses whose notifications are switched on. */
export function enabledNotificationStatuses(settings: AdminSettings): Set<IncidentStatus> {
  return new Set(
    NOTIFICATION_TOPICS.filter((topic) => settings.notifications[topic.id]).flatMap(
      (topic) => topic.statuses,
    ),
  );
}

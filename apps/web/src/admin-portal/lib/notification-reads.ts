import { createBrowserStore } from './browser-store';
import type { AdminIncident } from '../types/types';

/**
 * One notification per incident status. The id changes when the status
 * changes, so a new status shows as unread again.
 */
export function noticeId(incident: AdminIncident) {
  return `${incident.id}:${incident.status}`;
}

// Read state is per browser until the API stores notifications.
export const notificationReads = createBrowserStore<string[]>(
  'communityshield.admin.read-notifications',
  [],
  (raw) =>
    Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : [],
);

export function countUnread(incidents: AdminIncident[], readIds: string[]) {
  const read = new Set(readIds);
  return incidents.filter((incident) => !read.has(noticeId(incident))).length;
}

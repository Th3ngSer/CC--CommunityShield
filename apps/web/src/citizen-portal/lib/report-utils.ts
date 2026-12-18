import type { IncidentStatus } from '@communityshield/contracts';

import type { CitizenNotification } from '../types/notification.types';
import type { CitizenReport, Urgency } from '../types/report.types';
import { formatLocation } from './format-location';
import { TRANSLATORS, type Message, type Translator } from './translate';

interface StatusInfo {
  label: Message;
  /** What the status means for the person who reported it. */
  message: Message;
  color: string;
  badgeClass: string;
}

export const STATUS_INFO: Record<IncidentStatus, StatusInfo> = {
  SUBMITTED: {
    label: 'Submitted',
    message: 'Your report was received and is waiting for review.',
    color: '#F59E0B',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  VERIFIED: {
    label: 'Verified',
    message: 'An administrator confirmed your report.',
    color: '#3B82F6',
    badgeClass: 'bg-blue-100 text-blue-700',
  },
  ASSIGNED: {
    label: 'Assigned',
    message: 'A responder was assigned to your report.',
    color: '#8B5CF6',
    badgeClass: 'bg-violet-100 text-violet-700',
  },
  IN_PROGRESS: {
    label: 'In progress',
    message: 'A responder started working on your report.',
    color: '#06B6D4',
    badgeClass: 'bg-cyan-100 text-cyan-800',
  },
  RESOLVED: {
    label: 'Resolved',
    message: 'The responder marked your report as resolved.',
    color: '#10B981',
    badgeClass: 'bg-emerald-100 text-emerald-700',
  },
  REJECTED: {
    label: 'Rejected',
    message: 'An administrator did not accept this report.',
    color: '#EF4444',
    badgeClass: 'bg-red-100 text-red-700',
  },
};

/** Urgency in words that say what to choose. */
export const URGENCY_LABEL: Record<Urgency, Message> = {
  Critical: 'Life in danger',
  High: 'Getting worse',
  Moderate: 'No immediate danger',
};

const NORMAL_FLOW: IncidentStatus[] = [
  'SUBMITTED',
  'VERIFIED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
];

export interface TimelineStep {
  status: IncidentStatus;
  state: 'done' | 'current' | 'upcoming';
  at?: string;
  note?: string;
}

export function buildTimeline(report: CitizenReport): TimelineStep[] {
  const flow: IncidentStatus[] =
    report.status === 'REJECTED' ? ['SUBMITTED', 'REJECTED'] : NORMAL_FLOW;
  const currentIndex = flow.indexOf(report.status);

  return flow.map((status, index) => {
    const change = report.history?.find((entry) => entry.status === status);
    let at = change?.at;
    // Without a history, only the first and the latest change have known times.
    if (!at && index === 0) at = report.createdAt;
    if (!at && index === currentIndex) at = report.updatedAt;
    let state: TimelineStep['state'] = 'upcoming';
    if (index < currentIndex) state = 'done';
    else if (index === currentIndex) state = 'current';
    return { status, state, at, note: change?.note };
  });
}

export function isOpen(report: CitizenReport): boolean {
  return report.status !== 'RESOLVED' && report.status !== 'REJECTED';
}

/** The incident contract has no title, so one is built from the type and place. */
export function reportTitle(
  report: CitizenReport,
  translator: Translator = TRANSLATORS.EN,
): string {
  return `${translator.t(report.type ?? 'Flood')}: ${formatLocation(report, translator)}`;
}

/** The first part of the UUID is enough for a citizen to tell reports apart. */
export function shortId(id: string): string {
  return `RPT-${id.slice(0, 8).toUpperCase()}`;
}

/** Progress on the three-step bar: 1 verified, 2 team assigned, 3 resolved. */
export function progressStep({ status }: CitizenReport): number {
  if (status === 'VERIFIED') return 1;
  if (status === 'ASSIGNED' || status === 'IN_PROGRESS') return 2;
  return status === 'RESOLVED' ? 3 : 0;
}

/**
 * The API has no notification endpoint, so updates come from report statuses.
 * `alerts` are extra area alerts to list with them.
 */
export function buildNotifications(
  reports: CitizenReport[],
  readIds: readonly string[],
  alerts: Omit<CitizenNotification, 'unread'>[] = [],
  translator: Translator = TRANSLATORS.EN,
): CitizenNotification[] {
  const { t, sample } = translator;
  const updates = reports
    .filter((report) => report.status !== 'SUBMITTED')
    .map((report): Omit<CitizenNotification, 'unread'> => {
      const resolved = report.status === 'RESOLVED';
      return {
        id: `${report.id}:${report.status}`,
        reportId: report.id,
        badge: resolved ? 'Case Resolved' : 'Report Update',
        severity: resolved ? 'success' : 'info',
        title: `${t(STATUS_INFO[report.status].label)}: ${formatLocation(report, translator)}`,
        message: t(STATUS_INFO[report.status].message),
        at: report.updatedAt,
      };
    });
  const areaAlerts = alerts.map((alert) => ({
    ...alert,
    title: sample(alert.title),
    message: sample(alert.message),
  }));
  return [...updates, ...areaAlerts]
    .map((item) => ({ ...item, unread: !readIds.includes(item.id) }))
    .sort((a, b) => b.at.localeCompare(a.at));
}

/** Map pins for the reports that have coordinates. */
export function toMapMarkers(reports: CitizenReport[], { t, place }: Translator = TRANSLATORS.EN) {
  return reports.flatMap(({ id, status, latitude, longitude, locationText }) =>
    latitude === null || longitude === null
      ? []
      : [
          {
            id,
            latitude,
            longitude,
            label: `${t(STATUS_INFO[status].label)}: ${locationText ? place(locationText) : t('Flood report')}`,
            color: STATUS_INFO[status].color,
          },
        ],
  );
}

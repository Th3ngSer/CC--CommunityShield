import type { IncidentStatus, IncidentSummary } from '@communityshield/contracts';

export interface AttachmentView {
  id: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface StatusChange {
  status: IncidentStatus;
  at: string;
  note?: string;
}

export const INCIDENT_TYPES = [
  'Flash Flood',
  'Water Rescue',
  'Road Blocked',
  'Medical Aid',
] as const;
export type IncidentType = (typeof INCIDENT_TYPES)[number];

export const URGENCY_LEVELS = ['Critical', 'High', 'Moderate'] as const;
export type Urgency = (typeof URGENCY_LEVELS)[number];

/** Demo mode only: the API contract has no incident type or urgency yet. */
export interface DemoDetails {
  type?: IncidentType;
  urgency?: Urgency;
}

/**
 * IncidentSummary plus the detail fields docs/api.md leaves to be agreed with
 * the incident owner. They stay optional so the portal works without them.
 */
export interface CitizenReport extends IncidentSummary, DemoDetails {
  attachments?: AttachmentView[];
  history?: StatusChange[];
}

export interface NewReport {
  category: IncidentSummary['category'];
  description: string;
  locationText?: string;
  latitude?: number;
  longitude?: number;
}

export interface ReportFormValues {
  type: IncidentType;
  urgency: Urgency;
  description: string;
  district: string;
  landmark: string;
  latitude: string;
  longitude: string;
}

export type ReportFormErrors = Partial<Record<keyof ReportFormValues | 'location', string>>;

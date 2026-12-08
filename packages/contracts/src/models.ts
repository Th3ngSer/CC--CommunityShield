export const USER_ROLES = ['CITIZEN', 'ADMIN', 'RESPONDER'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const INCIDENT_STATUSES = [
  'SUBMITTED',
  'VERIFIED',
  'REJECTED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];

export const INCIDENT_CATEGORIES = ['FLOOD'] as const;
export type IncidentCategory = (typeof INCIDENT_CATEGORIES)[number];

export interface HealthResponse {
  status: 'ok';
  service: 'communityshield-api';
  timestamp: string;
}

export interface IncidentSummary {
  id: string;
  category: IncidentCategory;
  description: string;
  status: IncidentStatus;
  latitude: number | null;
  longitude: number | null;
  locationText: string | null;
  createdAt: string;
  updatedAt: string;
}

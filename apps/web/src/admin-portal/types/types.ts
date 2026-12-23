export type IncidentStatus =
  'SUBMITTED' | 'VERIFIED' | 'REJECTED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';

export type IncidentPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AdminIncident {
  id: string;
  title: string;
  type: string;
  description: string;
  location: string;
  province: string;
  /** Exact report position when the API has one; the map falls back to the province centre. */
  latitude?: number;
  longitude?: number;
  priority: IncidentPriority;
  status: IncidentStatus;
  reporterName: string;
  reportedAt: string;
  rejectionReason?: string;
  /** Responder team handling the incident; unset until it is assigned. */
  assignedTeam?: string;
  assignedResponderId?: string;
}

/** Minimal responder view returned by GET /users/responders. */
export interface Responder {
  id: string;
  displayName: string;
}

export interface IncidentFilters {
  search: string;
  status: string;
  priority: string;
  type: string;
  province: string;
  /** Inclusive local dates as YYYY-MM-DD; empty means no bound. */
  dateFrom: string;
  dateTo: string;
}

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: 'CITIZEN' | 'ADMIN' | 'RESPONDER';
  createdAt: string;
}

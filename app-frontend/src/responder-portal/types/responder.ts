export type NavSection =
  | 'overview'
  | 'assignments'
  | 'map'
  | 'progress'
  | 'reports'
  | 'notifications'
  | 'team';

export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';

export type IncidentStatus =
  | 'Assigned'
  | 'Acknowledged'
  | 'Dispatched'
  | 'In Progress'
  | 'Completed';

export type OperationalStage =
  | 'Assigned'
  | 'Acknowledged'
  | 'En Route'
  | 'Arrived at Scene'
  | 'Responding'
  | 'Completed';

export type TeamAvailability =
  | 'On-Duty • Deployed'
  | 'Available'
  | 'On-Mission'
  | 'Off-Duty';

export interface TimelineStep {
  stage: OperationalStage;
  description: string;
  timestamp: string | null;
  state: 'completed' | 'current' | 'pending';
}

export interface VerificationChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface Incident {
  id: string;
  title: string;
  emergencyType: string;
  sector: string;
  location: string;
  coordinates: string;
  priority: Priority;
  status: IncidentStatus;
  stage: OperationalStage;
  dispatchedAt: string;
  reportedAgo: string;
  affectedResidents: number;
  brief: string;
  fieldNotes: string;
  assignedTeam: string;
  etaMinutes: number;
  mapPos: {
    x: number;
    y: number;
    zone: string;
  };
  timeline: TimelineStep[];
  checklists: VerificationChecklistItem[];
}

export interface ResolutionReport {
  id: string;
  incidentId: string;
  emergencyType: string;
  finalStatus: string;
  resolutionStatus: string;
  submittedBy: string;
  date: string;
  reviewStatus: 'Approved' | 'Pending Review';
  peopleEvacuated: number;
  medicalCasesAssisted: number;
  damagedInfrastructure: number;
  summary: string;
  followUpNotes: string;
  photoName?: string;
}

export type NotificationCategory =
  | 'Critical Dispatch'
  | 'Alert / Surge'
  | 'Route Advisory'
  | 'System'
  | 'Verified'
  | 'Equipment';

export interface PortalNotification {
  id: string;
  category: NotificationCategory;
  severity: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  summary: string;
  fullMessage: string;
  timestamp: string;
  targetZone: string;
  assignedUnit: string;
  incidentId?: string;
  unread: boolean;
}

export interface NotificationPreferences {
  criticalPush: boolean;
  riverGaugeSms: boolean;
  allClearUpdates: boolean;
}

export interface SquadMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  contact: string;
  status: 'On-Duty' | 'Standby' | 'Off-Duty';
  initials: string;
}

export interface VehicleAsset {
  id: string;
  name: string;
  detail: string;
  status: 'Deployed' | 'Operational' | 'Active' | 'Verified';
}

export interface TeamProfile {
  id: string;
  name: string;
  sector: string;
  unitType: string;
  leader: string;
  primaryVehicle: string;
  availability: TeamAvailability;
  radioFrequency: string;
  gpsSync: string;
  members: SquadMember[];
  assets: VehicleAsset[];
}

export interface AnalyticsData {
  completedThisWeek: {day: string; count: number}[];
  weeklyDeltaLabel: string;
  avgResponseTime: string;
  avgResponseSeries: number[];
  distribution: {
    total: number;
    completedPercent: number;
    completedCount: number;
    inProgressCount: number;
    assignedCount: number;
  };
}

export interface PortalSnapshot {
  team: TeamProfile;
  incidents: Incident[];
  reports: ResolutionReport[];
  notifications: PortalNotification[];
  preferences: NotificationPreferences;
  analytics: AnalyticsData;
}

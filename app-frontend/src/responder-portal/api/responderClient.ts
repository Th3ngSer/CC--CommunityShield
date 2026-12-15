import type {
  Incident,
  IncidentStatus,
  NotificationPreferences,
  OperationalStage,
  PortalNotification,
  PortalSnapshot,
  ResolutionReport,
  TeamAvailability,
  TeamProfile,
} from '../types/responder';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const responderApi = {
  getSnapshot: () => request<PortalSnapshot>('/api/portal'),

  updateIncidentStatus: (
    id: string,
    payload: {
      status?: IncidentStatus;
      stage?: OperationalStage;
      fieldNotes?: string;
    },
  ) =>
    request<Incident>(`/api/incidents/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  toggleChecklist: (id: string, checklistId: string) =>
    request<Incident>(
      `/api/incidents/${encodeURIComponent(id)}/checklists/${encodeURIComponent(checklistId)}`,
      {method: 'PATCH'},
    ),

  createReport: (payload: {
    incidentId: string;
    finalStatus: string;
    peopleEvacuated: number;
    medicalCasesAssisted: number;
    damagedInfrastructure: number;
    summary: string;
    followUpNotes: string;
    photoName?: string;
  }) =>
    request<ResolutionReport>('/api/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  markNotificationRead: (id: string) =>
    request<PortalNotification[]>(
      `/api/notifications/${encodeURIComponent(id)}/read`,
      {method: 'PATCH'},
    ),

  markAllNotificationsRead: () =>
    request<PortalNotification[]>('/api/notifications/read-all', {
      method: 'PATCH',
    }),

  updatePreferences: (prefs: Partial<NotificationPreferences>) =>
    request<NotificationPreferences>('/api/notifications/preferences', {
      method: 'PATCH',
      body: JSON.stringify(prefs),
    }),

  updateTeamAvailability: (availability: TeamAvailability) =>
    request<TeamProfile>('/api/team/availability', {
      method: 'PATCH',
      body: JSON.stringify({availability}),
    }),
};

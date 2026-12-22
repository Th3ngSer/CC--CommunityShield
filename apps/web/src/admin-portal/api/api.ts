import type { IncidentSummary, PaginatedResponse } from '@communityshield/contracts';

import { apiRequest } from '@/shared/lib/api/client';
import { mockIncidents, mockResponders } from '../lib/mock-data';
import type { AdminIncident, AdminUser, Responder } from '../types/types';

// The incident and auth endpoints in docs/api.md are not implemented in the
// API yet. Until they are, the admin portal runs on mock data. Set
// NEXT_PUBLIC_ADMIN_USE_MOCK=false to call the real API through /api/v1.
export const USE_MOCK = process.env.NEXT_PUBLIC_ADMIN_USE_MOCK !== 'false';

// In-memory copy so verify/reject changes persist while navigating in mock mode.
let mockStore: AdminIncident[] = mockIncidents.map((incident) => ({ ...incident }));

// The API returns IncidentSummary, which has no title, province, priority,
// reporter name or assigned team. Fill those from what is available until the
// contract grows; assignedTeam stays unset, so the table shows "Unassigned".
function toAdminIncident(summary: IncidentSummary): AdminIncident {
  const location =
    summary.locationText ??
    (summary.latitude !== null && summary.longitude !== null
      ? `${summary.latitude.toFixed(4)}, ${summary.longitude.toFixed(4)}`
      : 'Unknown location');

  return {
    id: summary.id,
    title:
      summary.description.length > 60
        ? `${summary.description.slice(0, 57)}...`
        : summary.description,
    type: summary.category === 'FLOOD' ? 'Flood' : summary.category,
    description: summary.description,
    location,
    province: '',
    priority: 'MEDIUM',
    status: summary.status,
    reporterName: 'Citizen',
    reportedAt: summary.createdAt,
  };
}

function updateMock(id: string, changes: Partial<AdminIncident>): AdminIncident {
  const existing = mockStore.find((incident) => incident.id === id);
  if (!existing) throw new Error(`Incident ${id} not found`);

  const updated = { ...existing, ...changes };
  mockStore = mockStore.map((incident) => (incident.id === id ? updated : incident));
  return updated;
}

export async function fetchIncidents(): Promise<AdminIncident[]> {
  if (USE_MOCK) return [...mockStore];

  const response = await apiRequest<PaginatedResponse<IncidentSummary>>(
    '/incidents?page=1&pageSize=100',
  );
  return response.items.map(toAdminIncident);
}

export async function fetchIncident(id: string): Promise<AdminIncident> {
  if (USE_MOCK) {
    const incident = mockStore.find((item) => item.id === id);
    if (!incident) throw new Error(`Incident ${id} not found`);
    return { ...incident };
  }

  const summary = await apiRequest<IncidentSummary>(`/incidents/${id}`);
  return toAdminIncident(summary);
}

export async function verifyIncident(id: string): Promise<AdminIncident> {
  if (USE_MOCK) return updateMock(id, { status: 'VERIFIED' });

  const summary = await apiRequest<IncidentSummary>(`/incidents/${id}/verify`, {
    method: 'POST',
  });
  return toAdminIncident(summary);
}

export async function rejectIncident(id: string, reason: string): Promise<AdminIncident> {
  if (USE_MOCK) return updateMock(id, { status: 'REJECTED', rejectionReason: reason });

  const summary = await apiRequest<IncidentSummary>(`/incidents/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
  return { ...toAdminIncident(summary), rejectionReason: reason };
}

export async function fetchResponders(): Promise<Responder[]> {
  if (USE_MOCK) return [...mockResponders];

  return apiRequest<Responder[]>('/users/responders');
}

// Mirrors the API rules in docs/api.md: only VERIFIED incidents can be
// assigned (409 otherwise, including a second assignment) and the responder
// must exist.
export async function assignIncident(id: string, responder: Responder): Promise<AdminIncident> {
  if (USE_MOCK) {
    const existing = mockStore.find((incident) => incident.id === id);
    if (!existing) throw new Error(`Incident ${id} not found`);
    if (existing.status !== 'VERIFIED') {
      throw new Error('Only verified incidents can be assigned.');
    }
    if (!mockResponders.some((item) => item.id === responder.id)) {
      throw new Error('Responder not found.');
    }

    return updateMock(id, {
      status: 'ASSIGNED',
      assignedTeam: responder.displayName,
      assignedResponderId: responder.id,
    });
  }

  const summary = await apiRequest<IncidentSummary>(`/incidents/${id}/assign`, {
    method: 'POST',
    body: JSON.stringify({ responderId: responder.id }),
  });
  // IncidentSummary has no assignee yet, so keep the name the admin picked.
  return {
    ...toAdminIncident(summary),
    assignedTeam: responder.displayName,
    assignedResponderId: responder.id,
  };
}

export async function login(email: string, password: string): Promise<AdminUser> {
  if (USE_MOCK) {
    return {
      id: 'mock-admin',
      email,
      displayName: 'Administrator',
      role: 'ADMIN',
      createdAt: new Date().toISOString(),
    };
  }

  const user = await apiRequest<AdminUser>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  if (user.role !== 'ADMIN') {
    await logout();
    throw new Error('This account is not an administrator.');
  }

  return user;
}

export async function logout(): Promise<void> {
  if (USE_MOCK) return;

  await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
}

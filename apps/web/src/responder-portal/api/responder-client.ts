import { MockResponderPortal } from '../lib/mock-portal';

// The API has no responder endpoints yet, so this client serves demonstration
// data from memory and resets on reload. Once the endpoints exist, replace the
// bodies below with calls to apiRequest from '@/shared/lib/api/client'.
const portal = new MockResponderPortal();

// Return copies, as a real HTTP response would, so React state never shares
// references with the mock store.
async function respond<T>(value: T): Promise<T> {
  return structuredClone(value);
}

export const responderApi = {
  getSnapshot: async () => respond(portal.getSnapshot()),

  updateIncidentStatus: async (...args: Parameters<typeof portal.updateIncidentStatus>) =>
    respond(portal.updateIncidentStatus(...args)),

  toggleChecklist: async (id: string, checklistId: string) =>
    respond(portal.toggleChecklist(id, checklistId)),

  createReport: async (...args: Parameters<typeof portal.createReport>) =>
    respond(portal.createReport(...args)),

  markNotificationRead: async (id: string) => respond(portal.markNotificationRead(id)),

  markAllNotificationsRead: async () => respond(portal.markAllNotificationsRead()),

  updatePreferences: async (...args: Parameters<typeof portal.updateNotificationPreferences>) =>
    respond(portal.updateNotificationPreferences(...args)),

  updateTeamAvailability: async (...args: Parameters<typeof portal.updateTeamAvailability>) =>
    respond(portal.updateTeamAvailability(...args)),
};

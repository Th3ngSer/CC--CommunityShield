'use client';

import { Loader2 } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { responderApi } from '../api/responder-client';
import { SECTION_ROUTES, sectionFromPath } from '../lib/routes';
import { ResponderShell } from './responder-shell';
import type {
  Incident,
  IncidentStatus,
  NavSection,
  NotificationPreferences,
  OperationalStage,
  PortalSnapshot,
  TeamAvailability,
} from '../types/responder';

type StatusUpdate = { status?: IncidentStatus; stage?: OperationalStage; fieldNotes?: string };
type NewReport = Parameters<typeof responderApi.createReport>[0];

interface ResponderPortalContextValue {
  snapshot: PortalSnapshot;
  /** Undefined only when the team has no incidents. */
  selectedIncident: Incident | undefined;
  saving: boolean;
  selectIncident: (id: string) => void;
  navigate: (section: NavSection, incidentId?: string) => void;
  updateIncidentStatus: (id: string, payload: StatusUpdate) => Promise<void>;
  toggleChecklist: (id: string, checklistId: string) => Promise<void>;
  createReport: (payload: NewReport) => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  updatePreferences: (prefs: Partial<NotificationPreferences>) => Promise<void>;
  updateAvailability: (availability: TeamAvailability) => Promise<void>;
}

const ResponderPortalContext = createContext<ResponderPortalContextValue | null>(null);

export function useResponderPortal(): ResponderPortalContextValue {
  const value = useContext(ResponderPortalContext);
  if (!value) throw new Error('useResponderPortal must be used inside ResponderPortalProvider');
  return value;
}

export function ResponderPortalProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const activeSection = sectionFromPath(usePathname());
  const [snapshot, setSnapshot] = useState<PortalSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('INC-1024');

  const loadSnapshot = useCallback(
    () =>
      responderApi
        .getSnapshot()
        .then((data) => {
          setSnapshot(data);
          setError(null);
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : 'Failed to load Responder Portal data.');
        })
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const handleNavigate = (section: NavSection, incidentId?: string) => {
    if (incidentId) {
      setSelectedIncidentId(incidentId);
    }
    router.push(SECTION_ROUTES[section]);
  };

  const handleUpdateIncidentStatus = async (id: string, payload: StatusUpdate) => {
    setSaving(true);
    try {
      const updated = await responderApi.updateIncidentStatus(id, payload);
      setSnapshot((prev) =>
        prev
          ? {
              ...prev,
              incidents: prev.incidents.map((inc) => (inc.id === updated.id ? updated : inc)),
            }
          : prev,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleChecklist = async (id: string, checklistId: string) => {
    setSaving(true);
    try {
      const updated = await responderApi.toggleChecklist(id, checklistId);
      setSnapshot((prev) =>
        prev
          ? {
              ...prev,
              incidents: prev.incidents.map((inc) => (inc.id === updated.id ? updated : inc)),
            }
          : prev,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCreateReport = async (payload: NewReport) => {
    setSaving(true);
    try {
      await responderApi.createReport(payload);
      await loadSnapshot();
    } finally {
      setSaving(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    const notifications = await responderApi.markNotificationRead(id);
    setSnapshot((prev) => (prev ? { ...prev, notifications } : prev));
  };

  const handleMarkAllRead = async () => {
    const notifications = await responderApi.markAllNotificationsRead();
    setSnapshot((prev) => (prev ? { ...prev, notifications } : prev));
  };

  const handleUpdatePreferences = async (prefs: Partial<NotificationPreferences>) => {
    const preferences = await responderApi.updatePreferences(prefs);
    setSnapshot((prev) => (prev ? { ...prev, preferences } : prev));
  };

  const handleUpdateAvailability = async (availability: TeamAvailability) => {
    setSaving(true);
    try {
      const team = await responderApi.updateTeamAvailability(availability);
      setSnapshot((prev) => (prev ? { ...prev, team } : prev));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070E1A] text-slate-200 flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-[13px] font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-[#3B9BFF]" />
          <span>Connecting to Responder Portal...</span>
        </div>
      </div>
    );
  }

  if (error || !snapshot) {
    return (
      <div className="min-h-screen bg-[#070E1A] text-slate-200 flex items-center justify-center p-4">
        <div className="bg-[#0F1D32] border border-red-500/35 rounded-xl p-5 max-w-md w-full space-y-3 text-center">
          <div className="text-[14px] font-bold text-white">
            Unable to connect to Responder Portal API
          </div>
          <p className="text-[12px] text-slate-400">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadSnapshot();
            }}
            className="px-4 py-2 rounded-lg bg-[#1D7DFA] text-white text-[12px] font-semibold cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const selectedIncident =
    snapshot.incidents.find((i) => i.id === selectedIncidentId) ?? snapshot.incidents[0];
  const unreadNotifications = snapshot.notifications.filter((n) => n.unread).length;

  return (
    <ResponderPortalContext
      value={{
        snapshot,
        selectedIncident,
        saving,
        selectIncident: setSelectedIncidentId,
        navigate: handleNavigate,
        updateIncidentStatus: handleUpdateIncidentStatus,
        toggleChecklist: handleToggleChecklist,
        createReport: handleCreateReport,
        markRead: handleMarkRead,
        markAllRead: handleMarkAllRead,
        updatePreferences: handleUpdatePreferences,
        updateAvailability: handleUpdateAvailability,
      }}
    >
      <ResponderShell
        activeSection={activeSection}
        onNavigate={(section) => handleNavigate(section)}
        onSwitchToAdmin={() => router.push('/admin')}
        onSwitchToCitizen={() => router.push('/citizen')}
        team={snapshot.team}
        assignmentCount={snapshot.incidents.length}
        unreadNotifications={unreadNotifications}
      >
        {children}
      </ResponderShell>
    </ResponderPortalContext>
  );
}

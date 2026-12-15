import {Loader2} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {responderApi} from './api/responderClient';
import {ResponderShell} from './components/ResponderShell';
import type {
  IncidentStatus,
  NavSection,
  NotificationPreferences,
  OperationalStage,
  PortalSnapshot,
  TeamAvailability,
} from './types/responder';
import {AssignmentsView} from './views/AssignmentsView';
import {MapMonitoringView} from './views/MapMonitoringView';
import {NotificationsView} from './views/NotificationsView';
import {OverviewView} from './views/OverviewView';
import {ResolutionReportsView} from './views/ResolutionReportsView';
import {ResponseProgressView} from './views/ResponseProgressView';
import {TeamProfileView} from './views/TeamProfileView';

interface ResponderPortalAppProps {
  onSwitchToAdmin?: () => void;
  onSwitchToCitizen?: () => void;
}

export function ResponderPortalApp({
  onSwitchToAdmin,
  onSwitchToCitizen,
}: ResponderPortalAppProps) {
  const [snapshot, setSnapshot] = useState<PortalSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [selectedIncidentId, setSelectedIncidentId] =
    useState<string>('INC-1024');

  const loadSnapshot = useCallback(async () => {
    try {
      setError(null);
      const data = await responderApi.getSnapshot();
      setSnapshot(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load Responder Portal data.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const handleNavigate = (section: NavSection, incidentId?: string) => {
    if (incidentId) {
      setSelectedIncidentId(incidentId);
    }
    setActiveSection(section);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleUpdateIncidentStatus = async (
    id: string,
    payload: {
      status?: IncidentStatus;
      stage?: OperationalStage;
      fieldNotes?: string;
    },
  ) => {
    setSaving(true);
    try {
      const updated = await responderApi.updateIncidentStatus(id, payload);
      setSnapshot((prev) =>
        prev
          ? {
              ...prev,
              incidents: prev.incidents.map((inc) =>
                inc.id === updated.id ? updated : inc,
              ),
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
              incidents: prev.incidents.map((inc) =>
                inc.id === updated.id ? updated : inc,
              ),
            }
          : prev,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCreateReport = async (payload: {
    incidentId: string;
    finalStatus: string;
    peopleEvacuated: number;
    medicalCasesAssisted: number;
    damagedInfrastructure: number;
    summary: string;
    followUpNotes: string;
    photoName?: string;
  }) => {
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
    setSnapshot((prev) => (prev ? {...prev, notifications} : prev));
  };

  const handleMarkAllRead = async () => {
    const notifications = await responderApi.markAllNotificationsRead();
    setSnapshot((prev) => (prev ? {...prev, notifications} : prev));
  };

  const handleUpdatePreferences = async (
    prefs: Partial<NotificationPreferences>,
  ) => {
    const preferences = await responderApi.updatePreferences(prefs);
    setSnapshot((prev) => (prev ? {...prev, preferences} : prev));
  };

  const handleUpdateAvailability = async (availability: TeamAvailability) => {
    setSaving(true);
    try {
      const team = await responderApi.updateTeamAvailability(availability);
      setSnapshot((prev) => (prev ? {...prev, team} : prev));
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

  const unreadNotifications = snapshot.notifications.filter(
    (n) => n.unread,
  ).length;

  return (
    <ResponderShell
      activeSection={activeSection}
      onNavigate={(section) => handleNavigate(section)}
      onSwitchToAdmin={onSwitchToAdmin}
      onSwitchToCitizen={onSwitchToCitizen}
      team={snapshot.team}
      assignmentCount={snapshot.incidents.length}
      unreadNotifications={unreadNotifications}
    >
      {activeSection === 'overview' && (
        <OverviewView
          snapshot={snapshot}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={setSelectedIncidentId}
          onNavigate={handleNavigate}
          onUpdateIncidentStatus={handleUpdateIncidentStatus}
          onUpdateAvailability={handleUpdateAvailability}
          saving={saving}
        />
      )}

      {activeSection === 'assignments' && (
        <AssignmentsView
          incidents={snapshot.incidents}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={setSelectedIncidentId}
          onUpdateIncidentStatus={handleUpdateIncidentStatus}
          onNavigate={handleNavigate}
          saving={saving}
        />
      )}

      {activeSection === 'map' && (
        <MapMonitoringView
          incidents={snapshot.incidents}
          team={snapshot.team}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={setSelectedIncidentId}
          onNavigate={handleNavigate}
        />
      )}

      {activeSection === 'progress' && (
        <ResponseProgressView
          incidents={snapshot.incidents}
          selectedIncidentId={selectedIncidentId}
          onSelectIncident={setSelectedIncidentId}
          onUpdateIncidentStatus={handleUpdateIncidentStatus}
          onToggleChecklist={handleToggleChecklist}
          saving={saving}
        />
      )}

      {activeSection === 'reports' && (
        <ResolutionReportsView
          incidents={snapshot.incidents}
          reports={snapshot.reports}
          selectedIncidentId={selectedIncidentId}
          onCreateReport={handleCreateReport}
          saving={saving}
        />
      )}

      {activeSection === 'notifications' && (
        <NotificationsView
          notifications={snapshot.notifications}
          preferences={snapshot.preferences}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
          onUpdatePreferences={handleUpdatePreferences}
          onNavigate={handleNavigate}
        />
      )}

      {activeSection === 'team' && (
        <TeamProfileView
          team={snapshot.team}
          onUpdateAvailability={handleUpdateAvailability}
          saving={saving}
        />
      )}
    </ResponderShell>
  );
}

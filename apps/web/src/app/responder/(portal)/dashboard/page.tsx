'use client';

import { NoAssignments } from '@/responder-portal/components/no-assignments';
import { useResponderPortal } from '@/responder-portal/components/responder-portal-provider';
import { OverviewView } from '@/responder-portal/views/overview-view';

export default function ResponderDashboardPage() {
  const portal = useResponderPortal();
  if (!portal.selectedIncident) return <NoAssignments />;
  return (
    <OverviewView
      snapshot={portal.snapshot}
      selectedIncident={portal.selectedIncident}
      onSelectIncident={portal.selectIncident}
      onNavigate={portal.navigate}
      onUpdateIncidentStatus={portal.updateIncidentStatus}
      onUpdateAvailability={portal.updateAvailability}
      saving={portal.saving}
    />
  );
}

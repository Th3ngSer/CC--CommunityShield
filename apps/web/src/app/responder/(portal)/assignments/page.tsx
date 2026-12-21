'use client';

import { NoAssignments } from '@/responder-portal/components/no-assignments';
import { useResponderPortal } from '@/responder-portal/components/responder-portal-provider';
import { AssignmentsView } from '@/responder-portal/views/assignments-view';

export default function ResponderAssignmentsPage() {
  const portal = useResponderPortal();
  if (!portal.selectedIncident) return <NoAssignments />;
  return (
    <AssignmentsView
      incidents={portal.snapshot.incidents}
      selectedIncident={portal.selectedIncident}
      onSelectIncident={portal.selectIncident}
      onUpdateIncidentStatus={portal.updateIncidentStatus}
      onNavigate={portal.navigate}
      saving={portal.saving}
    />
  );
}

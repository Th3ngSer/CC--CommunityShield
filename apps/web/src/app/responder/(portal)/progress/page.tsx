'use client';

import { NoAssignments } from '@/responder-portal/components/no-assignments';
import { useResponderPortal } from '@/responder-portal/components/responder-portal-provider';
import { ResponseProgressView } from '@/responder-portal/views/response-progress-view';

export default function ResponderProgressPage() {
  const portal = useResponderPortal();
  if (!portal.selectedIncident) return <NoAssignments />;
  return (
    <ResponseProgressView
      key={portal.selectedIncident.id}
      incidents={portal.snapshot.incidents}
      selectedIncident={portal.selectedIncident}
      onSelectIncident={portal.selectIncident}
      onUpdateIncidentStatus={portal.updateIncidentStatus}
      onToggleChecklist={portal.toggleChecklist}
      saving={portal.saving}
    />
  );
}

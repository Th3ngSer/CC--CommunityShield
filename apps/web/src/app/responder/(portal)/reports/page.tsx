'use client';

import { useResponderPortal } from '@/responder-portal/components/responder-portal-provider';
import { ResolutionReportsView } from '@/responder-portal/views/resolution-reports-view';

export default function ResponderReportsPage() {
  const portal = useResponderPortal();
  return (
    <ResolutionReportsView
      key={portal.selectedIncident?.id}
      incidents={portal.snapshot.incidents}
      reports={portal.snapshot.reports}
      selectedIncidentId={portal.selectedIncident?.id ?? ''}
      onCreateReport={portal.createReport}
      saving={portal.saving}
    />
  );
}

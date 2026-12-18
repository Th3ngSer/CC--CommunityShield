'use client';

import { NoAssignments } from '@/responder-portal/components/no-assignments';
import { useResponderPortal } from '@/responder-portal/components/responder-portal-provider';
import { MapMonitoringView } from '@/responder-portal/views/map-monitoring-view';

export default function ResponderMapPage() {
  const portal = useResponderPortal();
  if (!portal.selectedIncident) return <NoAssignments />;
  return (
    <MapMonitoringView
      incidents={portal.snapshot.incidents}
      team={portal.snapshot.team}
      selectedIncident={portal.selectedIncident}
      onSelectIncident={portal.selectIncident}
      onNavigate={portal.navigate}
    />
  );
}

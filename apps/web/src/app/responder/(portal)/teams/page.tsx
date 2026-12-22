'use client';

import { useResponderPortal } from '@/responder-portal/components/responder-portal-provider';
import { TeamProfileView } from '@/responder-portal/views/team-profile-view';

export default function ResponderTeamsPage() {
  const portal = useResponderPortal();
  return (
    <TeamProfileView
      team={portal.snapshot.team}
      onUpdateAvailability={portal.updateAvailability}
      saving={portal.saving}
    />
  );
}

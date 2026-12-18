'use client';

import { useResponderPortal } from '@/responder-portal/components/responder-portal-provider';
import { NotificationsView } from '@/responder-portal/views/notifications-view';

export default function ResponderNotificationsPage() {
  const portal = useResponderPortal();
  return (
    <NotificationsView
      notifications={portal.snapshot.notifications}
      preferences={portal.snapshot.preferences}
      onMarkRead={portal.markRead}
      onMarkAllRead={portal.markAllRead}
      onUpdatePreferences={portal.updatePreferences}
      onNavigate={portal.navigate}
    />
  );
}

import { Bell } from 'lucide-react';

import { ComingSoon } from '@/features/admin/components/coming-soon';

export default function NotificationsPage() {
  return (
    <ComingSoon
      icon={Bell}
      title="Notifications"
      description="Alerts for new reports and status changes. Until then, pending reports are listed in Incident Management."
    />
  );
}

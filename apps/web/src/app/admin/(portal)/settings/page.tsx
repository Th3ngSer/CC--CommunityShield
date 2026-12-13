import { Settings } from 'lucide-react';

import { ComingSoon } from '@/features/admin/components/coming-soon';

export default function SettingsPage() {
  return (
    <ComingSoon
      icon={Settings}
      title="Settings"
      description="Admin account, notification preferences and system configuration."
    />
  );
}

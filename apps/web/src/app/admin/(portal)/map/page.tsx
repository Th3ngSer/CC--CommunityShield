import { Map as MapIcon } from 'lucide-react';

import { ComingSoon } from '@/features/admin/components/coming-soon';

export default function MapMonitoringPage() {
  return (
    <ComingSoon
      icon={MapIcon}
      title="Map Monitoring"
      description="A full-screen national map with live incident pins, flood zones and province filters."
    />
  );
}

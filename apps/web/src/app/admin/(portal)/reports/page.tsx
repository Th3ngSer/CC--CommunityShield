import { BarChart3 } from 'lucide-react';

import { ComingSoon } from '@/features/admin/components/coming-soon';

export default function ReportsAnalyticsPage() {
  return (
    <ComingSoon
      icon={BarChart3}
      title="Reports & Analytics"
      description="Trends by province, incident type and response time, with exportable reports."
    />
  );
}

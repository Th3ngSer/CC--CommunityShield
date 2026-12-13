import { Users } from 'lucide-react';

import { ComingSoon } from '@/features/admin/components/coming-soon';

export default function ResponseTeamsPage() {
  return (
    <ComingSoon
      icon={Users}
      title="Response Teams"
      description="Manage responder teams, their availability, and the incidents assigned to them."
    />
  );
}

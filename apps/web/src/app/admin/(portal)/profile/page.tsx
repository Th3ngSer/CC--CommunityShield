import { User } from 'lucide-react';

import { ComingSoon } from '@/admin-portal/components/coming-soon';

export default function ProfilePage() {
  return (
    <ComingSoon
      icon={User}
      title="Profile"
      description="Administrator account details and password management."
    />
  );
}

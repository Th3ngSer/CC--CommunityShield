import type { ReactNode } from 'react';

import { RequireRole } from '@/auth/components/require-role';
import { CitizenShell } from '@/citizen-portal/components/citizen-shell';

export default function CitizenLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole role="CITIZEN" tone="light">
      <CitizenShell>{children}</CitizenShell>
    </RequireRole>
  );
}

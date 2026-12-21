import type { ReactNode } from 'react';

import { CitizenShell } from '@/citizen-portal/components/citizen-shell';

export default function CitizenLayout({ children }: { children: ReactNode }) {
  return <CitizenShell>{children}</CitizenShell>;
}

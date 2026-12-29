import { RequireRole } from '@/auth/components/require-role';
import { AdminShell } from '@/admin-portal/components/admin-shell';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <RequireRole role="ADMIN" tone="light">
      <AdminShell>{children}</AdminShell>
    </RequireRole>
  );
}

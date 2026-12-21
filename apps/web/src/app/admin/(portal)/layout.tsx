import { AdminShell } from '@/admin-portal/components/admin-shell';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return <AdminShell adminName="Administrator">{children}</AdminShell>;
}

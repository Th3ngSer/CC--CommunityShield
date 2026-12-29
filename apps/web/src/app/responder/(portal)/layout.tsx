import { RequireRole } from '@/auth/components/require-role';
import { ResponderPortalProvider } from '@/responder-portal/components/responder-portal-provider';

export default function ResponderLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole role="RESPONDER">
      <ResponderPortalProvider>{children}</ResponderPortalProvider>
    </RequireRole>
  );
}

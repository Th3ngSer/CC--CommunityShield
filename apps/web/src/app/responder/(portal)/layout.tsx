import { ResponderPortalProvider } from '@/responder-portal/components/responder-portal-provider';

export default function ResponderLayout({ children }: { children: React.ReactNode }) {
  return <ResponderPortalProvider>{children}</ResponderPortalProvider>;
}

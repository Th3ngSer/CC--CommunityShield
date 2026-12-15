import {useEffect, useState} from 'react';
import {AdminPortalApp} from './admin-portal/AdminPortalApp';
import {CitizenPortalApp} from './citizen-portal/CitizenPortalApp';
import {ResponderPortalApp} from './responder-portal/ResponderPortalApp';

type PortalMode = 'responder' | 'admin' | 'citizen';

const PORTAL_PATHS: Record<PortalMode, string> = {
  responder: '/responder',
  admin: '/admin',
  citizen: '/citizen',
};

export default function App() {
  const [portalMode, setPortalMode] = useState<PortalMode>(() => {
    if (window.location.pathname.startsWith('/admin')) return 'admin';
    if (window.location.pathname.startsWith('/citizen')) return 'citizen';
    return 'responder';
  });

  // "/" and unknown paths open the responder portal; show it as /responder.
  useEffect(() => {
    if (
      portalMode === 'responder' &&
      !window.location.pathname.startsWith(PORTAL_PATHS.responder)
    ) {
      window.history.replaceState(null, '', PORTAL_PATHS.responder);
    }
  }, [portalMode]);

  const switchTo = (mode: PortalMode) => {
    setPortalMode(mode);
    window.history.replaceState(null, '', PORTAL_PATHS[mode]);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  if (portalMode === 'citizen') {
    return <CitizenPortalApp onSwitchPortal={switchTo} />;
  }

  if (portalMode === 'admin') {
    return <AdminPortalApp onSwitchPortal={switchTo} />;
  }

  return (
    <ResponderPortalApp
      onSwitchToAdmin={() => switchTo('admin')}
      onSwitchToCitizen={() => switchTo('citizen')}
    />
  );
}

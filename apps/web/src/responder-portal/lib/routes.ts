import type { NavSection } from '../types/responder';

export const SECTION_ROUTES: Record<NavSection, string> = {
  overview: '/responder/dashboard',
  assignments: '/responder/assignments',
  map: '/responder/map',
  progress: '/responder/progress',
  reports: '/responder/reports',
  notifications: '/responder/notifications',
  team: '/responder/teams',
};

export function sectionFromPath(pathname: string): NavSection {
  const sections = Object.keys(SECTION_ROUTES) as NavSection[];
  return sections.find((section) => pathname.startsWith(SECTION_ROUTES[section])) ?? 'overview';
}

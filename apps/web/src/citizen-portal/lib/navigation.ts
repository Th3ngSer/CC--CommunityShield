import {
  ClipboardList,
  House,
  Map as MapIcon,
  Siren,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

import type { Message } from './translate';

interface MenuItem {
  href: string;
  label: Message;
  icon: LucideIcon;
  /** The main action, shown in red. */
  primary?: boolean;
}

/** Notifications are opened with the bell in the header instead. */
export const MENU_ITEMS: MenuItem[] = [
  { href: '/citizen/home', label: 'Home', icon: House },
  { href: '/citizen/map', label: 'Map', icon: MapIcon },
  { href: '/citizen/reports', label: 'Report', icon: Siren, primary: true },
  { href: '/citizen/my-reports', label: 'My Reports', icon: ClipboardList },
  { href: '/citizen/profile', label: 'Profile', icon: UserRound },
];

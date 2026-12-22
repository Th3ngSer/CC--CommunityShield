import {
  CircleAlert,
  HeartPulse,
  LifeBuoy,
  TrafficCone,
  Waves,
  type LucideIcon,
} from 'lucide-react';

import type { IncidentType } from '../types/report.types';

const TYPE_STYLE: Record<IncidentType, { icon: LucideIcon; className: string }> = {
  'Flash Flood': { icon: Waves, className: 'bg-blue-100 text-blue-700' },
  'Water Rescue': { icon: LifeBuoy, className: 'bg-red-100 text-red-600' },
  'Road Blocked': { icon: TrafficCone, className: 'bg-amber-100 text-amber-800' },
  'Medical Aid': { icon: HeartPulse, className: 'bg-emerald-100 text-emerald-700' },
};
const DEFAULT_STYLE = { icon: CircleAlert, className: 'bg-blue-100 text-blue-700' };

export function IncidentTypeIcon({ type }: { type?: IncidentType }) {
  const { icon: Icon, className } = type ? TYPE_STYLE[type] : DEFAULT_STYLE;
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${className}`}
    >
      <Icon className="h-5.5 w-5.5" aria-hidden="true" />
    </span>
  );
}

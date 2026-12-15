import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Navigation,
  ShieldAlert,
  Waves,
} from 'lucide-react';
import type {IncidentStatus, Priority} from '../../responder-portal/types/responder';

export function PriorityBadge({priority}: {priority: Priority}) {
  const styles: Record<Priority, string> = {
    Critical: 'bg-red-500/15 text-red-400 border-red-500/35',
    High: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
    Medium: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/35',
    Low: 'bg-slate-500/15 text-slate-300 border-slate-500/35',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

export function StatusBadge({status}: {status: IncidentStatus | string}) {
  const map: Record<string, string> = {
    'In Progress': 'bg-blue-500/15 text-blue-400 border-blue-500/35',
    Dispatched: 'bg-sky-500/15 text-sky-400 border-sky-500/35',
    Acknowledged: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
    Assigned: 'bg-slate-500/15 text-slate-300 border-slate-500/35',
    Completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    Approved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    'Pending Review': 'bg-amber-500/15 text-amber-400 border-amber-500/35',
    'Evacuation Complete':
      'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    'Area Secured': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    'Monitoring Active': 'bg-amber-500/15 text-amber-400 border-amber-500/35',
    Deployed: 'bg-blue-500/15 text-blue-400 border-blue-500/35',
    Operational: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    Active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    Verified: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    'On-Duty': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    'En Route': 'bg-blue-500/15 text-blue-400 border-blue-500/35',
  };
  const cls = map[status] ?? 'bg-slate-500/15 text-slate-300 border-slate-500/35';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}

export function EmergencyTypeIcon({
  emergencyType,
  priority,
}: {
  emergencyType: string;
  priority: Priority;
}) {
  const lower = emergencyType.toLowerCase();
  if (priority === 'Critical' || lower.includes('flood')) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-red-500/15 text-red-400 border border-red-500/25 shrink-0">
        <Droplets className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (lower.includes('road') || lower.includes('bridge')) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-amber-500/15 text-amber-400 border border-amber-500/25 shrink-0">
        <AlertTriangle className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (lower.includes('water') || lower.includes('culvert')) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-yellow-500/15 text-yellow-400 border border-yellow-500/25 shrink-0">
        <Waves className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (lower.includes('supply')) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-blue-500/15 text-blue-400 border border-blue-500/25 shrink-0">
        <Navigation className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (lower.includes('drainage')) {
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" />
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-blue-500/15 text-blue-400 border border-blue-500/25 shrink-0">
      <ShieldAlert className="w-3.5 h-3.5" />
    </span>
  );
}

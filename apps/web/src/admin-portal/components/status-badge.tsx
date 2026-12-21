import type { IncidentPriority, IncidentStatus } from '../types/types';

const statusConfig: Record<IncidentStatus, { label: string; className: string }> = {
  SUBMITTED: {
    label: 'Pending Verification',
    className: 'bg-amber-950/80 text-amber-400 border-amber-700/70',
  },
  VERIFIED: {
    label: 'Verified',
    className: 'bg-blue-950/80 text-blue-300 border-blue-700/70',
  },
  REJECTED: {
    label: 'Rejected',
    className: 'bg-red-950/80 text-red-400 border-red-700/70',
  },
  ASSIGNED: {
    label: 'Dispatched',
    className: 'bg-purple-950/80 text-purple-300 border-purple-700/70',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    className: 'bg-teal-950/80 text-teal-300 border-teal-700/70',
  },
  RESOLVED: {
    label: 'Resolved',
    className: 'bg-emerald-950/80 text-emerald-400 border-emerald-700/70',
  },
};

const priorityConfig: Record<IncidentPriority, { label: string; className: string }> = {
  CRITICAL: {
    label: 'Critical',
    className: 'bg-red-950/80 text-red-400 border-red-700/70',
  },
  HIGH: {
    label: 'High',
    className: 'bg-amber-950/80 text-amber-400 border-amber-700/70',
  },
  MEDIUM: {
    label: 'Medium',
    className: 'bg-blue-950/80 text-blue-300 border-blue-700/70',
  },
  LOW: {
    label: 'Low',
    className: 'bg-emerald-950/80 text-emerald-400 border-emerald-700/70',
  },
};

export function statusLabel(status: IncidentStatus) {
  return statusConfig[status].label;
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: IncidentPriority }) {
  const config = priorityConfig[priority];

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

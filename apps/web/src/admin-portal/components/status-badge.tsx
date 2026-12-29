import type { IncidentPriority, IncidentStatus } from '../types/types';

const statusConfig: Record<IncidentStatus, { label: string; className: string }> = {
  SUBMITTED: {
    label: 'Pending Verification',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  VERIFIED: {
    label: 'Verified',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  REJECTED: {
    label: 'Rejected',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
  ASSIGNED: {
    label: 'Dispatched',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    className: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  RESOLVED: {
    label: 'Resolved',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

const priorityConfig: Record<IncidentPriority, { label: string; className: string }> = {
  CRITICAL: {
    label: 'Critical',
    className: 'bg-red-50 text-red-700 border-red-200',
  },
  HIGH: {
    label: 'High',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  MEDIUM: {
    label: 'Medium',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  LOW: {
    label: 'Low',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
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

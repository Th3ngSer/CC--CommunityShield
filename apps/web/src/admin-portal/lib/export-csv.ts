import { statusLabel } from '../components/status-badge';
import type { AdminIncident } from '../types/types';

export function exportIncidentsCsv(
  incidents: AdminIncident[],
  filename = 'community-shield-incidents.csv',
) {
  const headers = [
    'ID',
    'Title',
    'Type',
    'Location',
    'Province',
    'Severity',
    'Status',
    'Assigned Team',
    'Reported',
  ];
  const rows = incidents.map((incident) =>
    [
      incident.id,
      incident.title,
      incident.type,
      incident.location,
      incident.province,
      incident.priority,
      statusLabel(incident.status),
      incident.assignedTeam ?? '',
      incident.reportedAt,
    ]
      .map((value) => `"${String(value).replace(/"/g, '""')}"`)
      .join(','),
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

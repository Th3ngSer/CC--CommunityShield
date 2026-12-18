export interface CitizenNotification {
  /** Changes whenever the report status changes, so a new status is unread again. */
  id: string;
  /** Not set for sample area alerts. */
  reportId?: string;
  badge: 'Critical Warning' | 'Weather Advisory' | 'Report Update' | 'Case Resolved';
  severity: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  at: string;
  unread: boolean;
}

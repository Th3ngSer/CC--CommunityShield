import {Injectable} from '@nestjs/common';
import type {
  CitizenIncidentType,
  CitizenNotification,
  CitizenProfile,
  CitizenReport,
  CitizenSnapshot,
  CitizenUrgency,
} from '../../src/citizen-portal/types/citizen';

@Injectable()
export class CitizenPortalService {
  private snapshot: CitizenSnapshot = {
    profile: {
      id: 'CIT-PHN-00412',
      name: 'Sophea Sok',
      district: 'Chamkar Mon, Phnom Penh',
      mobilePhone: '+855 12 345 678',
      emergencyContact: 'Dara Sok (Family)',
      language: 'EN',
      floodWarningsEnabled: true,
      reportUpdatesEnabled: true,
    },
    warning: {
      badge: 'FLOOD WARNING',
      time: '12m ago',
      title: 'Prek Thnot River — Kampong Speu',
      message:
        'Water level reached 5.42m (exceeds 5.20m danger mark). Avoid low-lying bridges along National Road 4.',
      activeZonesCount: 3,
    },
    regionalStatus: {
      mekongLevel: '4.35m',
      mekongState: 'Normal',
      openShelters: 14,
      sheltersState: 'Available',
      responseEta: '~14m',
      etaLabel: 'Avg ETA',
    },
    reports: [
      {
        id: 'RPT-2026-0842',
        title: 'Flash Flood on Monivong Blvd',
        type: 'Flash Flood',
        urgency: 'Critical',
        district: 'Chamkar Mon, Phnom Penh',
        landmark: 'Preah Monivong Blvd, near St. 360',
        description:
          'Knee-deep floodwater rising near intersection; two vehicles stalled and elderly residents need assistance.',
        photoName: 'IMG_8342.jpg',
        reportedAgo: '18 mins ago',
        status: 'In Progress',
        assignedNote: 'Team Alpha-2 dispatched to location',
        progressStep: 2,
      },
      {
        id: 'RPT-2026-0831',
        title: 'Drainage Overflow near Phsar Thmei',
        type: 'Flash Flood',
        urgency: 'High',
        district: 'Daun Penh, Phnom Penh',
        landmark: 'Central Market East Gate',
        description:
          'Reviewed by Phnom Penh Ops Desk. Municipal drainage crew queued.',
        reportedAgo: '2 hours ago',
        status: 'Verified',
        assignedNote: 'Municipal drainage crew queued',
        progressStep: 1,
      },
      {
        id: 'RPT-2026-0815',
        title: 'Fallen Tree Blocking Street 271',
        type: 'Road Blocked',
        urgency: 'Moderate',
        district: 'Boeng Keng Kang, Phnom Penh',
        landmark: 'Street 271 Junction',
        description:
          'Cleared by Rapid Response Unit 3. Road returned to traffic.',
        reportedAgo: 'Yesterday',
        status: 'Resolved',
        assignedNote: 'Cleared by Rapid Response Unit 3',
        progressStep: 3,
      },
    ],
    mapZones: [
      {
        id: 'ZONE-01',
        category: 'Danger Zone',
        title: 'Prek Thnot Basin — Kampong Speu',
        metricLabel: '5.42m level',
        description:
          'Road closure along National Road 4 km 42–46. Use elevated detour.',
        mapPos: {x: 34, y: 63},
      },
      {
        id: 'ZONE-02',
        category: 'Safe Shelter',
        title: 'Wat Phnom Community Relief Center',
        metricLabel: '140 / 300 capacity',
        description:
          'Daun Penh, Phnom Penh • Clean water, medical aid, dry shelter.',
        mapPos: {x: 56, y: 44},
      },
      {
        id: 'ZONE-03',
        category: 'Watch Advisory',
        title: 'Ta Khmau Riverside — Kandal',
        metricLabel: '4.35m level',
        description:
          'Moderate river rise observed. Keep emergency kit ready.',
        mapPos: {x: 53, y: 68},
      },
    ],
    notifications: [
      {
        id: 'CN-01',
        badge: 'Critical Warning',
        severity: 'critical',
        title: 'Prek Thnot River Flood Alert',
        message:
          'Water level reached 5.42m in Kampong Speu. Residents near low-lying roads should move vehicles to higher ground.',
        time: '12 mins ago',
        unread: true,
      },
      {
        id: 'CN-02',
        badge: 'Report Update',
        severity: 'info',
        title: 'Team Alpha-2 Assigned to RPT-2026-0842',
        message:
          'Your report for Flash Flood on Monivong Blvd is now In Progress. Estimated arrival: 14 minutes.',
        time: '24 mins ago',
        unread: true,
      },
      {
        id: 'CN-03',
        badge: 'Weather Advisory',
        severity: 'warning',
        title: 'Mekong Lower Basin Watch — Kandal',
        message:
          'Heavy monsoon rainfall forecasted across Kandal and Phnom Penh through midnight.',
        time: '2 hours ago',
        unread: false,
      },
      {
        id: 'CN-04',
        badge: 'Case Resolved',
        severity: 'success',
        title: 'Report RPT-2026-0815 Completed',
        message:
          'Fallen tree on Street 271 has been cleared by Rapid Response Unit 3.',
        time: 'Yesterday',
        unread: false,
      },
    ],
  };

  getSnapshot(): CitizenSnapshot {
    return this.snapshot;
  }

  createReport(payload: {
    type: CitizenIncidentType;
    urgency: CitizenUrgency;
    district: string;
    landmark: string;
    description: string;
    photoName?: string;
  }): CitizenReport {
    const nextNum = 843 + this.snapshot.reports.length - 3;
    const newReport: CitizenReport = {
      id: `RPT-2026-0${nextNum}`,
      title: `${payload.type} near ${payload.landmark}`,
      type: payload.type,
      urgency: payload.urgency,
      district: payload.district,
      landmark: payload.landmark,
      description: payload.description,
      photoName: payload.photoName,
      reportedAgo: 'Just now',
      status: 'Verified',
      assignedNote: 'Submitted to NCDM triage queue',
      progressStep: 1,
    };
    this.snapshot.reports = [newReport, ...this.snapshot.reports];

    const newNotif: CitizenNotification = {
      id: `CN-${Date.now()}`,
      badge: 'Report Update',
      severity: 'info',
      title: `Report ${newReport.id} Received`,
      message: `${newReport.type} at ${newReport.landmark} (${newReport.district}) has been logged for priority dispatch.`,
      time: 'Just now',
      unread: true,
    };
    this.snapshot.notifications = [newNotif, ...this.snapshot.notifications];
    return newReport;
  }

  markAllNotificationsRead(): CitizenNotification[] {
    this.snapshot.notifications = this.snapshot.notifications.map((n) => ({
      ...n,
      unread: false,
    }));
    return this.snapshot.notifications;
  }

  updateProfile(payload: Partial<CitizenProfile>): CitizenProfile {
    this.snapshot.profile = {
      ...this.snapshot.profile,
      ...payload,
    };
    return this.snapshot.profile;
  }
}

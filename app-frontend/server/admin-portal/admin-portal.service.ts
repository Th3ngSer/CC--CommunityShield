import {Injectable, NotFoundException} from '@nestjs/common';
import type {
  AdminIncident,
  AdminIncidentStatus,
  AdminNotificationItem,
  AdminPriority,
  AdminResponseTeam,
  AdminSettings,
  AdminSnapshot,
} from '../../src/admin-portal/types/admin';

@Injectable()
export class AdminPortalService {
  private snapshot: AdminSnapshot = {
    incidents: [
      {
        id: 'INC-2041',
        title: 'Kampong Cham River Embankment Overflow',
        type: 'Flood',
        location: 'Kampong Cham • Koh Pen',
        province: 'Kampong Cham',
        reportedAt: '10 mins ago',
        severity: 'Critical',
        status: 'Pending Verification',
        dispatchedAt: '08:20 AM',
        assignedTeam: 'Unassigned',
        responseTime: '14 min',
        coordinates: '11.9885° N, 105.4631° E',
        mapPos: {x: 68, y: 47},
      },
      {
        id: 'INC-2040',
        title: 'Severe Flooding — Sangkae River Sector 4',
        type: 'Flood',
        location: 'Battambang • Sangkae River',
        province: 'Battambang',
        reportedAt: '24 mins ago',
        severity: 'Critical',
        status: 'In Progress',
        dispatchedAt: '08:15 AM',
        assignedTeam: 'TEAM-04 (Flood Rescue)',
        responseTime: '18 min',
        coordinates: '13.0957° N, 103.2022° E',
        mapPos: {x: 24, y: 42},
      },
      {
        id: 'INC-2039',
        title: 'National Road 5 Culvert Washout',
        type: 'Road Blockage',
        location: 'Pursat • Kandieng',
        province: 'Pursat',
        reportedAt: '48 mins ago',
        severity: 'High',
        status: 'Dispatched',
        dispatchedAt: '07:50 AM',
        assignedTeam: 'TEAM-07 (Highway Ops)',
        responseTime: '22 min',
        coordinates: '12.5671° N, 103.9242° E',
        mapPos: {x: 37, y: 55},
      },
      {
        id: 'INC-2038',
        title: 'Tonle Sap Upstream Surge Warning',
        type: 'Flood',
        location: 'Siem Reap • Chong Kneas',
        province: 'Siem Reap',
        reportedAt: '1 hr ago',
        severity: 'High',
        status: 'In Progress',
        dispatchedAt: '07:25 AM',
        assignedTeam: 'TEAM-02 (Marine Swift)',
        responseTime: '26 min',
        coordinates: '13.2852° N, 103.8295° E',
        mapPos: {x: 49, y: 31},
      },
      {
        id: 'INC-2037',
        title: 'Hillside Slope Mudslide Near Route 48',
        type: 'Landslide',
        location: 'Koh Kong • Mondol Seima',
        province: 'Koh Kong',
        reportedAt: '2 hrs ago',
        severity: 'Medium',
        status: 'Dispatched',
        dispatchedAt: '06:45 AM',
        assignedTeam: 'TEAM-11 (Engineering)',
        responseTime: '31 min',
        coordinates: '11.6153° N, 102.9838° E',
        mapPos: {x: 22, y: 69},
      },
      {
        id: 'INC-2036',
        title: 'Urban Stormwater Drainage Blockage',
        type: 'Drainage',
        location: 'Phnom Penh • Chbar Ampov',
        province: 'Phnom Penh',
        reportedAt: '3 hrs ago',
        severity: 'Low',
        status: 'Resolved',
        dispatchedAt: '05:30 AM',
        assignedTeam: 'TEAM-01 (Capital Metro)',
        responseTime: '19 min',
        coordinates: '11.5318° N, 104.9369° E',
        mapPos: {x: 56, y: 65},
      },
    ],
    teams: [
      {
        id: 'TEAM-04',
        name: 'Flood Rescue Team 04',
        baseProvince: 'Battambang',
        leader: 'Sora Sok',
        members: 6,
        specialty: 'Swift Water Rescue',
        vehicle: 'Amphibious Truck',
        status: 'Deployed',
        lastActive: '2m ago',
        stageIndex: 3,
        mapPos: {x: 27, y: 46},
      },
      {
        id: 'TEAM-02',
        name: 'Tonle Sap Marine Unit',
        baseProvince: 'Siem Reap',
        leader: 'Bora Keo',
        members: 8,
        specialty: 'Boat Evacuation',
        vehicle: 'Patrol Craft x2',
        status: 'Deployed',
        lastActive: '5m ago',
        stageIndex: 4,
        mapPos: {x: 48, y: 35},
      },
      {
        id: 'TEAM-07',
        name: 'Highway Clearance Squad',
        baseProvince: 'Pursat',
        leader: 'Chantha Lim',
        members: 5,
        specialty: 'Road & Culvert Ops',
        vehicle: 'Heavy Winch 4x4',
        status: 'Deployed',
        lastActive: '9m ago',
        stageIndex: 2,
        mapPos: {x: 39, y: 57},
      },
      {
        id: 'TEAM-01',
        name: 'Capital Rapid Response',
        baseProvince: 'Phnom Penh',
        leader: 'Vicheka Sun',
        members: 10,
        specialty: 'Urban Flood & Pump',
        vehicle: 'Command Van + Pump',
        status: 'Available',
        lastActive: '14m ago',
        stageIndex: 5,
        mapPos: {x: 57, y: 63},
      },
      {
        id: 'TEAM-09',
        name: 'Mekong East Medical Aid',
        baseProvince: 'Kampong Cham',
        leader: 'Sophea Nhem',
        members: 7,
        specialty: 'Trauma & Relief',
        vehicle: 'Field Ambulance 4x4',
        status: 'Available',
        lastActive: '18m ago',
        stageIndex: 0,
        mapPos: {x: 69, y: 50},
      },
      {
        id: 'TEAM-11',
        name: 'Coastal Engineering Unit',
        baseProvince: 'Kampot',
        leader: 'Kosal Meas',
        members: 6,
        specialty: 'Slope & Barrier Ops',
        vehicle: 'Utility Loader',
        status: 'Unavailable',
        lastActive: '1h ago',
        stageIndex: 1,
        mapPos: {x: 52, y: 78},
      },
    ],
    riverGauges: [
      {
        id: 'RG-01',
        station: 'Sangkae River (Battambang)',
        province: 'Battambang',
        levelMeters: 4.85,
        maxMeters: 5.5,
        thresholdLabel: '4.85m / 4.5m Alert',
        status: 'Critical',
      },
      {
        id: 'RG-02',
        station: 'Mekong Gauge (Kampong Cham)',
        province: 'Kampong Cham',
        levelMeters: 13.4,
        maxMeters: 16.0,
        thresholdLabel: '13.40m / 13.0m Watch',
        status: 'Warning',
      },
      {
        id: 'RG-03',
        station: 'Tonle Sap (Phnom Penh)',
        province: 'Phnom Penh',
        levelMeters: 7.12,
        maxMeters: 10.5,
        thresholdLabel: '7.12m / 9.5m Safe',
        status: 'Normal',
      },
    ],
    shelters: [
      {
        id: 'SH-01',
        name: 'Battambang Sector Alpha',
        province: 'Battambang',
        occupancy: 340,
        capacity: 500,
        status: 'Active',
      },
      {
        id: 'SH-02',
        name: 'Siem Reap High Ground Hall',
        province: 'Siem Reap',
        occupancy: 120,
        capacity: 400,
        status: 'Active',
      },
    ],
    systemHealth: [
      {
        id: 'SYS-01',
        name: 'Hydrology Telemetry API',
        metric: '99.9% uptime',
        status: 'Healthy',
      },
      {
        id: 'SYS-02',
        name: 'Battambang Sensor Grid',
        metric: 'High load • 120ms',
        status: 'Warning',
      },
      {
        id: 'SYS-03',
        name: 'SAT-COM Fleet Uplink',
        metric: '12 units active',
        status: 'Healthy',
      },
      {
        id: 'SYS-04',
        name: 'Public Alert SMS Gateway',
        metric: '218 delivered',
        status: 'Healthy',
      },
    ],
    notifications: [
      {
        id: 'AN-01',
        title: 'Critical Flood Warning — Battambang',
        summary:
          'Sangkae River surpassed 4.8m threshold; immediate evacuation advised.',
        type: 'Emergency Alert',
        recipient: 'All Units & Battambang',
        priority: 'Critical',
        time: '5 mins ago',
        status: 'Active',
        unread: true,
      },
      {
        id: 'AN-02',
        title: 'Team Assignment Dispatched — TEAM-04',
        summary:
          'TEAM-04 assigned to INC-2040 Sangkae River emergency operation.',
        type: 'Team Assignment',
        recipient: 'TEAM-04 (Sora Sok)',
        priority: 'High',
        time: '14 mins ago',
        status: 'Delivered',
        unread: true,
      },
      {
        id: 'AN-03',
        title: 'NCDM Weather Radar Feed Synchronized',
        summary:
          'Hourly satellite precipitation grid refreshed across 25 provinces.',
        type: 'System Update',
        recipient: 'System Admins',
        priority: 'Medium',
        time: '38 mins ago',
        status: 'Sent',
        unread: true,
      },
      {
        id: 'AN-04',
        title: 'Kampong Cham Embankment Alert Broadcast',
        summary:
          'Commune leaders notified of high water watch along Koh Pen road.',
        type: 'Emergency Alert',
        recipient: 'Kampong Cham Sector',
        priority: 'High',
        time: '1 hr ago',
        status: 'Active',
        unread: false,
      },
      {
        id: 'AN-05',
        title: 'Phnom Penh Drainage Incident Resolved',
        summary:
          'Chbar Ampov stormwater outflow cleared by Capital Rapid Response.',
        type: 'Resolved Notice',
        recipient: 'NCDM HQ',
        priority: 'Low',
        time: '3 hrs ago',
        status: 'Read',
        unread: false,
      },
    ],
    settings: {
      systemName: 'S.A.F.E.R. — Community Shield',
      shortCode: 'CS-NCDM',
      description:
        'National Emergency Operations & Flood Response Management System',
      defaultLanguage: 'English',
      timezone: 'Asia/Phnom_Penh (UTC+7)',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: '24-hour (HH:mm)',
      supportEmail: 'ops-support@communityshield.gov.kh',
      autoDispatchCritical: true,
      publicSmsAlerts: true,
      sensorPollingSeconds: 30,
      retentionDays: 365,
    },
  };

  getSnapshot(): AdminSnapshot {
    return this.snapshot;
  }

  createIncident(payload: {
    title: string;
    type: AdminIncident['type'];
    province: string;
    location: string;
    severity: AdminPriority;
    assignedTeam?: string;
  }): AdminIncident {
    const nextNum = 2042 + this.snapshot.incidents.length - 6;
    const newInc: AdminIncident = {
      id: `INC-${nextNum}`,
      title: payload.title,
      type: payload.type,
      province: payload.province,
      location: payload.location || `${payload.province} Sector`,
      reportedAt: 'Just now',
      severity: payload.severity,
      status:
        payload.assignedTeam && payload.assignedTeam !== 'Unassigned'
          ? 'Dispatched'
          : 'Pending Verification',
      dispatchedAt: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      assignedTeam: payload.assignedTeam || 'Unassigned',
      responseTime: '—',
      coordinates: '12.5657° N, 104.9910° E',
      mapPos: {
        x: 35 + ((this.snapshot.incidents.length * 11) % 38),
        y: 34 + ((this.snapshot.incidents.length * 9) % 36),
      },
    };
    this.snapshot.incidents = [newInc, ...this.snapshot.incidents];
    return newInc;
  }

  updateIncident(
    id: string,
    payload: {status?: AdminIncidentStatus; assignedTeam?: string},
  ): AdminIncident {
    const found = this.snapshot.incidents.find((i) => i.id === id);
    if (!found) {
      throw new NotFoundException(`Admin incident ${id} not found`);
    }
    if (payload.status) found.status = payload.status;
    if (payload.assignedTeam) found.assignedTeam = payload.assignedTeam;
    return found;
  }

  createTeam(payload: {
    name: string;
    baseProvince: string;
    leader: string;
    members: number;
    specialty: string;
    vehicle: string;
  }): AdminResponseTeam {
    const nextNum = 12 + this.snapshot.teams.length - 6;
    const team: AdminResponseTeam = {
      id: `TEAM-${nextNum}`,
      name: payload.name,
      baseProvince: payload.baseProvince,
      leader: payload.leader,
      members: Number(payload.members) || 6,
      specialty: payload.specialty,
      vehicle: payload.vehicle,
      status: 'Available',
      lastActive: 'Just now',
      stageIndex: 0,
      mapPos: {x: 45, y: 50},
    };
    this.snapshot.teams = [team, ...this.snapshot.teams];
    return team;
  }

  updateTeamStatus(
    id: string,
    status: AdminResponseTeam['status'],
  ): AdminResponseTeam {
    const found = this.snapshot.teams.find((t) => t.id === id);
    if (!found) {
      throw new NotFoundException(`Team ${id} not found`);
    }
    found.status = status;
    found.lastActive = 'Just now';
    return found;
  }

  createNotification(payload: {
    title: string;
    summary: string;
    type: AdminNotificationItem['type'];
    recipient: string;
    priority: AdminPriority;
  }): AdminNotificationItem {
    const item: AdminNotificationItem = {
      id: `AN-${Date.now()}`,
      title: payload.title,
      summary: payload.summary,
      type: payload.type,
      recipient: payload.recipient,
      priority: payload.priority,
      time: 'Just now',
      status: 'Sent',
      unread: true,
    };
    this.snapshot.notifications = [item, ...this.snapshot.notifications];
    return item;
  }

  markAllNotificationsRead(): AdminNotificationItem[] {
    this.snapshot.notifications = this.snapshot.notifications.map((n) => ({
      ...n,
      unread: false,
      status: n.status === 'Active' ? 'Active' : 'Read',
    }));
    return this.snapshot.notifications;
  }

  updateSettings(payload: Partial<AdminSettings>): AdminSettings {
    this.snapshot.settings = {
      ...this.snapshot.settings,
      ...payload,
    };
    return this.snapshot.settings;
  }
}

import {Injectable, NotFoundException} from '@nestjs/common';
import type {
  Incident,
  IncidentStatus,
  NotificationPreferences,
  OperationalStage,
  PortalNotification,
  PortalSnapshot,
  ResolutionReport,
  TeamAvailability,
  TimelineStep,
} from '../../src/responder-portal/types/responder';

const STAGE_ORDER: OperationalStage[] = [
  'Assigned',
  'Acknowledged',
  'En Route',
  'Arrived at Scene',
  'Responding',
  'Completed',
];

const STAGE_DESCRIPTIONS: Record<OperationalStage, string> = {
  Assigned: 'Dispatched by NCDM Operations Center to TEAM-04.',
  Acknowledged: 'Confirmed by Team Leader Sora Sok; crew briefed and mobilized.',
  'En Route': 'Amphibious unit & rescue boat deployed along priority corridor.',
  'Arrived at Scene': 'Unit positioned at incident perimeter for sector assessment.',
  Responding: 'Active evacuation, barrier reinforcement, and relief operations.',
  Completed: 'All residents secured and site cleared for handover.',
};

function buildTimeline(
  currentStage: OperationalStage,
  timestamps: Partial<Record<OperationalStage, string>>,
): TimelineStep[] {
  const currentIdx = STAGE_ORDER.indexOf(currentStage);
  return STAGE_ORDER.map((stage, index) => {
    let state: TimelineStep['state'] = 'pending';
    if (currentStage === 'Completed' || index < currentIdx) {
      state = 'completed';
    } else if (index === currentIdx) {
      state = 'current';
    }
    return {
      stage,
      description: STAGE_DESCRIPTIONS[stage],
      timestamp:
        state === 'pending'
          ? null
          : timestamps[stage] ||
            new Date().toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            }),
      state,
    };
  });
}

@Injectable()
export class ResponderPortalService {
  private snapshot: PortalSnapshot = {
    team: {
      id: 'TEAM-04',
      name: 'Flood Rescue Team 04',
      sector: 'Battambang & Pursat Sector',
      unitType: 'Rapid Response Unit',
      leader: 'Sora Sok',
      primaryVehicle: 'Amphibious Rescue Truck',
      availability: 'On-Duty • Deployed',
      radioFrequency: 'VHF 156.800 MHz',
      gpsSync: 'Active • 0.8s latency',
      members: [
        {
          id: 'MEM-01',
          name: 'Sora Sok',
          role: 'Team Leader',
          specialty: 'Water Rescue & Ops Command',
          contact: '+855 12 480 214',
          status: 'On-Duty',
          initials: 'SS',
        },
        {
          id: 'MEM-02',
          name: 'Dara Vann',
          role: 'Swift Operator',
          specialty: 'Amphibious Logistics & Boat Pilot',
          contact: '+855 17 905 338',
          status: 'On-Duty',
          initials: 'DV',
        },
        {
          id: 'MEM-03',
          name: 'Nary Phan',
          role: 'Medical Aid',
          specialty: 'Trauma Triage & Field Stabilization',
          contact: '+855 89 314 772',
          status: 'On-Duty',
          initials: 'NP',
        },
        {
          id: 'MEM-04',
          name: 'Sokha Meas',
          role: 'Communications',
          specialty: 'VHF Relay & Drone Telemetry',
          contact: '+855 15 628 490',
          status: 'On-Duty',
          initials: 'SM',
        },
        {
          id: 'MEM-05',
          name: 'Vanna Chhorn',
          role: 'Rescue Diver',
          specialty: 'Submerged Extraction & Rigging',
          contact: '+855 77 411 906',
          status: 'On-Duty',
          initials: 'VC',
        },
        {
          id: 'MEM-06',
          name: 'Rithy Keo',
          role: 'Field Engineer',
          specialty: 'Pump Ops & Structural Safety',
          contact: '+855 92 204 511',
          status: 'On-Duty',
          initials: 'RK',
        },
      ],
      assets: [
        {
          id: 'AST-01',
          name: 'Amphibious Rescue Truck',
          detail: 'Unit ID: AMP-04 • Fuel 88%',
          status: 'Deployed',
        },
        {
          id: 'AST-02',
          name: 'Inflatable Rescue Boats (x2)',
          detail: 'Twin 40HP Outboard • Staged',
          status: 'Operational',
        },
        {
          id: 'AST-03',
          name: 'SAT-COM Emergency Radio Kit',
          detail: 'VHF / UHF Encrypted Mesh',
          status: 'Active',
        },
        {
          id: 'AST-04',
          name: 'Mobile Floodlight & Pump Kit',
          detail: 'High-Capacity Dewatering',
          status: 'Verified',
        },
      ],
    },
    incidents: [
      {
        id: 'INC-1024',
        title: 'Severe Flooding — Sangkae River',
        emergencyType: 'Severe Flooding',
        sector: 'Battambang',
        location: 'Battambang • Sangkae River',
        coordinates: '13.0957° N, 103.2022° E',
        priority: 'Critical',
        status: 'In Progress',
        stage: 'En Route',
        dispatchedAt: '08:15 AM',
        reportedAgo: '24m ago',
        affectedResidents: 340,
        brief:
          'Rapid river surge overflowing eastern embankment near Sangkae Bridge. 340 residents in low-lying riverside cluster require immediate boat evacuation and high-ground shelter staging.',
        fieldNotes:
          'River level at 4.85m (+0.6m above warning). Access via Route 5 remains passable for amphibious truck; two rescue boats staged.',
        assignedTeam: 'TEAM-04 (Sora Sok)',
        etaMinutes: 12,
        mapPos: {x: 24, y: 46, zone: 'Battambang'},
        timeline: buildTimeline('En Route', {
          Assigned: '08:15 AM',
          Acknowledged: '08:18 AM',
          'En Route': '08:24 AM',
        }),
        checklists: [
          {
            id: 'chk-1',
            label: 'Evacuation route cleared & secured',
            checked: true,
          },
          {
            id: 'chk-2',
            label: 'Medical & emergency supplies distributed',
            checked: true,
          },
          {
            id: 'chk-3',
            label: 'Citizens moved to safe shelter perimeter',
            checked: false,
          },
        ],
      },
      {
        id: 'INC-1023',
        title: 'Road Blockage — Route 6',
        emergencyType: 'Road Blockage',
        sector: 'Siem Reap',
        location: 'Siem Reap • Route 6',
        coordinates: '13.3633° N, 103.8564° E',
        priority: 'High',
        status: 'Assigned',
        stage: 'Assigned',
        dispatchedAt: '07:40 AM',
        reportedAgo: '58m ago',
        affectedResidents: 120,
        brief:
          'Fallen culvert debris and mud washout blocking two-lane highway access for supply convoys heading toward northern shelters.',
        fieldNotes:
          'Awaiting heavy winch deployment after Sangkae River priority sweep.',
        assignedTeam: 'TEAM-04 (Sora Sok)',
        etaMinutes: 35,
        mapPos: {x: 56, y: 31, zone: 'Siem Reap'},
        timeline: buildTimeline('Assigned', {
          Assigned: '07:40 AM',
        }),
        checklists: [
          {
            id: 'chk-1',
            label: 'Traffic diversion cones deployed',
            checked: false,
          },
          {
            id: 'chk-2',
            label: 'Debris cleared from primary lane',
            checked: false,
          },
          {
            id: 'chk-3',
            label: 'Convoy passage verified safe',
            checked: false,
          },
        ],
      },
      {
        id: 'INC-1022',
        title: 'Rising Water Level — Kampot',
        emergencyType: 'Rising Water Level',
        sector: 'Kampot',
        location: 'Kampot • Preaek Tuek',
        coordinates: '10.6104° N, 104.1814° E',
        priority: 'Medium',
        status: 'Dispatched',
        stage: 'Acknowledged',
        dispatchedAt: '06:55 AM',
        reportedAgo: '1h 40m ago',
        affectedResidents: 85,
        brief:
          'Tidal backflow and upstream runoff raising canal levels by 18cm/hr near Preaek Tuek municipal market.',
        fieldNotes:
          'Early warning sirens activated; sandbag pallet staging confirmed with local commune.',
        assignedTeam: 'TEAM-04 (Sora Sok)',
        etaMinutes: 28,
        mapPos: {x: 66, y: 66, zone: 'Kampot'},
        timeline: buildTimeline('Acknowledged', {
          Assigned: '06:55 AM',
          Acknowledged: '07:03 AM',
        }),
        checklists: [
          {
            id: 'chk-1',
            label: 'River gauge telemetry calibrated',
            checked: true,
          },
          {
            id: 'chk-2',
            label: 'Sandbag perimeter reinforced',
            checked: false,
          },
          {
            id: 'chk-3',
            label: 'Market stalls evacuated safely',
            checked: false,
          },
        ],
      },
      {
        id: 'INC-1021',
        title: 'Blocked Residential Drainage',
        emergencyType: 'Blocked Drainage',
        sector: 'Phnom Penh',
        location: 'Phnom Penh • Chbar Ampov',
        coordinates: '11.5318° N, 104.9369° E',
        priority: 'High',
        status: 'Completed',
        stage: 'Completed',
        dispatchedAt: 'Yesterday',
        reportedAgo: '14h ago',
        affectedResidents: 210,
        brief:
          'Storm drain outflow obstructed by storm debris causing knee-deep standing water across residential blocks 3 and 4.',
        fieldNotes:
          'Debris cleared using portable pump and grapple hook. Water levels receded within 90 minutes.',
        assignedTeam: 'TEAM-04 (Sora Sok)',
        etaMinutes: 0,
        mapPos: {x: 42, y: 74, zone: 'Phnom Penh'},
        timeline: buildTimeline('Completed', {
          Assigned: 'Yesterday 04:10 PM',
          Acknowledged: 'Yesterday 04:15 PM',
          'En Route': 'Yesterday 04:22 PM',
          'Arrived at Scene': 'Yesterday 04:41 PM',
          Responding: 'Yesterday 04:50 PM',
          Completed: 'Yesterday 06:15 PM',
        }),
        checklists: [
          {
            id: 'chk-1',
            label: 'Storm grate obstruction removed',
            checked: true,
          },
          {
            id: 'chk-2',
            label: 'Dewatering pump cycle complete',
            checked: true,
          },
          {
            id: 'chk-3',
            label: 'Sector handed back to local ward',
            checked: true,
          },
        ],
      },
      {
        id: 'INC-1020',
        title: 'School Evacuation Support',
        emergencyType: 'School Evacuation',
        sector: 'Battambang',
        location: 'Battambang • Ek Phnom',
        coordinates: '13.1244° N, 103.2415° E',
        priority: 'Critical',
        status: 'Completed',
        stage: 'Completed',
        dispatchedAt: 'Yesterday',
        reportedAgo: '18h ago',
        affectedResidents: 190,
        brief:
          'Primary school courtyard inundated following levee seepage; 190 students and staff assisted to District Hall shelter.',
        fieldNotes:
          'All students accounted for; medical aid kit issued for minor abrasions.',
        assignedTeam: 'TEAM-04 (Sora Sok)',
        etaMinutes: 0,
        mapPos: {x: 29, y: 54, zone: 'Battambang'},
        timeline: buildTimeline('Completed', {
          Assigned: 'Yesterday 11:10 AM',
          Acknowledged: 'Yesterday 11:14 AM',
          'En Route': 'Yesterday 11:19 AM',
          'Arrived at Scene': 'Yesterday 11:32 AM',
          Responding: 'Yesterday 11:40 AM',
          Completed: 'Yesterday 01:05 PM',
        }),
        checklists: [
          {id: 'chk-1', label: 'Headcount verified with principal', checked: true},
          {id: 'chk-2', label: 'Safe transport completed', checked: true},
          {id: 'chk-3', label: 'Shelter intake logged', checked: true},
        ],
      },
      {
        id: 'INC-1019',
        title: 'Culvert Overflow — Kampong Cham',
        emergencyType: 'Culvert Overflow',
        sector: 'Kampong Cham',
        location: 'Kampong Cham • Koh Pen',
        coordinates: '11.9885° N, 105.4631° E',
        priority: 'Medium',
        status: 'Completed',
        stage: 'Completed',
        dispatchedAt: 'Dec 09',
        reportedAgo: '2d ago',
        affectedResidents: 64,
        brief:
          'Overflow along approach road culvert; emergency sandbag berm constructed.',
        fieldNotes: 'Structural inspection passed with no bridge scour.',
        assignedTeam: 'TEAM-04 (Sora Sok)',
        etaMinutes: 0,
        mapPos: {x: 72, y: 49, zone: 'Kampong Cham'},
        timeline: buildTimeline('Completed', {
          Assigned: 'Dec 09 09:00 AM',
          Acknowledged: 'Dec 09 09:05 AM',
          'En Route': 'Dec 09 09:14 AM',
          'Arrived at Scene': 'Dec 09 09:38 AM',
          Responding: 'Dec 09 09:45 AM',
          Completed: 'Dec 09 11:30 AM',
        }),
        checklists: [
          {id: 'chk-1', label: 'Sandbags stacked at culvert', checked: true},
          {id: 'chk-2', label: 'Water level stabilized', checked: true},
          {id: 'chk-3', label: 'Local monitor assigned', checked: true},
        ],
      },
      {
        id: 'INC-1018',
        title: 'Supply Boat Delivery — Pursat',
        emergencyType: 'Supply Boat Delivery',
        sector: 'Pursat',
        location: 'Pursat • Kandieng',
        coordinates: '12.5671° N, 103.9242° E',
        priority: 'Medium',
        status: 'Completed',
        stage: 'Completed',
        dispatchedAt: 'Dec 09',
        reportedAgo: '2d ago',
        affectedResidents: 145,
        brief:
          'Delivered 40 clean water filtration kits and medical dry rations to cut-off village.',
        fieldNotes: 'Delivery signed by commune chief; return sweep clear.',
        assignedTeam: 'TEAM-04 (Sora Sok)',
        etaMinutes: 0,
        mapPos: {x: 38, y: 59, zone: 'Pursat'},
        timeline: buildTimeline('Completed', {
          Assigned: 'Dec 09 01:15 PM',
          Acknowledged: 'Dec 09 01:18 PM',
          'En Route': 'Dec 09 01:28 PM',
          'Arrived at Scene': 'Dec 09 02:10 PM',
          Responding: 'Dec 09 02:15 PM',
          Completed: 'Dec 09 03:45 PM',
        }),
        checklists: [
          {id: 'chk-1', label: '40 ration packs distributed', checked: true},
          {id: 'chk-2', label: 'Water filters demonstrated', checked: true},
          {id: 'chk-3', label: 'Manifest signed', checked: true},
        ],
      },
      {
        id: 'INC-1017',
        title: 'Bridge Inspection — Battambang',
        emergencyType: 'Bridge Inspection',
        sector: 'Battambang',
        location: 'Battambang • Ratanak',
        coordinates: '13.0811° N, 103.1945° E',
        priority: 'Low',
        status: 'Completed',
        stage: 'Completed',
        dispatchedAt: 'Dec 08',
        reportedAgo: '3d ago',
        affectedResidents: 50,
        brief:
          'Post-surge pier stability check on pedestrian suspension crossing.',
        fieldNotes: 'Cable tension nominal; bridge reopened for foot traffic.',
        assignedTeam: 'TEAM-04 (Sora Sok)',
        etaMinutes: 0,
        mapPos: {x: 20, y: 41, zone: 'Battambang'},
        timeline: buildTimeline('Completed', {
          Assigned: 'Dec 08 10:00 AM',
          Acknowledged: 'Dec 08 10:06 AM',
          'En Route': 'Dec 08 10:15 AM',
          'Arrived at Scene': 'Dec 08 10:30 AM',
          Responding: 'Dec 08 10:35 AM',
          Completed: 'Dec 08 11:40 AM',
        }),
        checklists: [
          {id: 'chk-1', label: 'Abutment erosion checked', checked: true},
          {id: 'chk-2', label: 'Debris cleared from piers', checked: true},
          {id: 'chk-3', label: 'Safety clearance posted', checked: true},
        ],
      },
    ],
    reports: [
      {
        id: 'REP-408',
        incidentId: 'INC-1020',
        emergencyType: 'Kampong Speu Flash Flood',
        finalStatus: 'Resolved — All Clear',
        resolutionStatus: 'Evacuation Complete',
        submittedBy: 'Sora Sok',
        date: 'Dec 10, 2026',
        reviewStatus: 'Approved',
        peopleEvacuated: 190,
        medicalCasesAssisted: 6,
        damagedInfrastructure: 2,
        summary:
          'Evacuated 190 students and faculty from flooded school perimeter to elevated district shelter using twin inflatable boats.',
        followUpNotes:
          'Recommend temporary sandbag trenching along south boundary wall prior to next rainfall peak.',
      },
      {
        id: 'REP-407',
        incidentId: 'INC-1021',
        emergencyType: 'Pursat Bridge Overflow',
        finalStatus: 'Resolved — All Clear',
        resolutionStatus: 'Area Secured',
        submittedBy: 'Sora Sok',
        date: 'Dec 10, 2026',
        reviewStatus: 'Approved',
        peopleEvacuated: 54,
        medicalCasesAssisted: 2,
        damagedInfrastructure: 1,
        summary:
          'Cleared storm debris blocking main drainage culvert and restored full residential road access within 90 minutes.',
        followUpNotes:
          'Schedule municipal culvert grate inspection within 72 hours.',
      },
      {
        id: 'REP-406',
        incidentId: 'INC-1019',
        emergencyType: 'Takeo Canal Breach',
        finalStatus: 'Partially Contained',
        resolutionStatus: 'Monitoring Active',
        submittedBy: 'Dara Vann',
        date: 'Dec 09, 2026',
        reviewStatus: 'Pending Review',
        peopleEvacuated: 64,
        medicalCasesAssisted: 1,
        damagedInfrastructure: 3,
        summary:
          'Reinforced 40m embankment section with 280 sandbags and coordinated water pump installation with district engineers.',
        followUpNotes:
          'Leave overnight water-level telemetry buoy active until canal drops below 2.8m.',
      },
    ],
    notifications: [
      {
        id: 'NTF-01',
        category: 'Critical Dispatch',
        severity: 'critical',
        title: 'New Assignment: INC-1024 (Severe Flooding) — Battambang',
        summary:
          'Dispatched to Flood Rescue Team 04 • Sangkae River sector surge.',
        fullMessage:
          'NCDM Operations Center has assigned INC-1024 to Flood Rescue Team 04. River gauge exceeded 4.8m critical threshold in Sangkae River sector 4. Immediate boat staging and high-ground evacuation corridor requested.',
        timestamp: '6 mins ago',
        targetZone: 'Battambang • Sangkae River',
        assignedUnit: 'TEAM-04 (Sora Sok)',
        incidentId: 'INC-1024',
        unread: true,
      },
      {
        id: 'NTF-02',
        category: 'Alert / Surge',
        severity: 'warning',
        title: 'Sangkae River Gauge Exceeded 4.8m Threshold',
        summary:
          'Hydrology Station BTB-04 triggered automated flood surge alert.',
        fullMessage:
          'Automated telemetry from Sangkae Upstream Gauge BTB-04 indicates +0.65m rise over the past 90 minutes. Downstream embankments in Sector 4 and Ek Phnom require active visual monitoring.',
        timestamp: '18 mins ago',
        targetZone: 'Battambang Basin',
        assignedUnit: 'TEAM-04 Hydro Watch',
        incidentId: 'INC-1024',
        unread: true,
      },
      {
        id: 'NTF-03',
        category: 'Route Advisory',
        severity: 'info',
        title: 'National Road 5 Detour Approved Near KM 294',
        summary:
          'Traffic police cleared emergency priority lane for rescue convoys.',
        fullMessage:
          'Provincial Traffic Unit confirmed priority convoy clearance on National Road 5 bypass. Amphibious vehicles and medical trucks may proceed at full emergency speed.',
        timestamp: '42 mins ago',
        targetZone: 'Route 5 / Battambang Corridor',
        assignedUnit: 'All Regional Units',
        incidentId: 'INC-1023',
        unread: true,
      },
      {
        id: 'NTF-04',
        category: 'System',
        severity: 'info',
        title: 'NCDM Field Sync Roster Updated — 06:00 Shift Handover',
        summary:
          'All 6 TEAM-04 personnel verified online with active VHF beacons.',
        fullMessage:
          'Shift handover completed at 06:00 AM. VHF Channel 16 encrypted mesh and satellite uplink confirmed operational across all squad tablets.',
        timestamp: '2 hrs ago',
        targetZone: 'Command Center',
        assignedUnit: 'TEAM-04',
        unread: true,
      },
      {
        id: 'NTF-05',
        category: 'Verified',
        severity: 'success',
        title: 'REP-408 (Kampong Speu) Verified by NCDM HQ',
        summary:
          'Resolution report approved and archived into regional compliance log.',
        fullMessage:
          'NCDM QA Supervisor reviewed and approved Resolution Report REP-408 for INC-1020. SLA compliance recorded at 100%.',
        timestamp: 'Yesterday',
        targetZone: 'Kampong Speu Sector',
        assignedUnit: 'Sora Sok',
        unread: false,
      },
      {
        id: 'NTF-06',
        category: 'Equipment',
        severity: 'info',
        title: 'Boat #2 40HP Engine Battery Replaced',
        summary:
          'Maintenance crew signed off pre-deployment inspection checklist.',
        fullMessage:
          'Logistics Workshop replaced auxiliary marine battery on Rescue Boat #2 and verified full cold-start readiness prior to morning deployment.',
        timestamp: 'Dec 09',
        targetZone: 'Battambang Depot',
        assignedUnit: 'Dara Vann',
        unread: false,
      },
    ],
    preferences: {
      criticalPush: true,
      riverGaugeSms: true,
      allClearUpdates: true,
    },
    analytics: {
      completedThisWeek: [
        {day: 'Mon', count: 3},
        {day: 'Tue', count: 5},
        {day: 'Wed', count: 4},
        {day: 'Thu', count: 7},
        {day: 'Fri', count: 5},
        {day: 'Sat', count: 6},
        {day: 'Sun', count: 8},
      ],
      weeklyDeltaLabel: '+14% vs wk',
      avgResponseTime: '18.4 min',
      avgResponseSeries: [22, 21, 20, 22, 19, 18.8, 18.4],
      distribution: {
        total: 14,
        completedPercent: 64,
        completedCount: 9,
        inProgressCount: 3,
        assignedCount: 2,
      },
    },
  };

  getSnapshot(): PortalSnapshot {
    return this.snapshot;
  }

  getIncidents(): Incident[] {
    return this.snapshot.incidents;
  }

  getIncidentById(id: string): Incident {
    const found = this.snapshot.incidents.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Incident ${id} not found`);
    }
    return found;
  }

  updateIncidentStatus(
    id: string,
    payload: {status?: IncidentStatus; stage?: OperationalStage; fieldNotes?: string},
  ): Incident {
    const incident = this.getIncidentById(id);
    if (payload.status) {
      incident.status = payload.status;
    }
    if (payload.stage) {
      incident.stage = payload.stage;
      const existingTimes: Partial<Record<OperationalStage, string>> = {};
      for (const step of incident.timeline) {
        if (step.timestamp) {
          existingTimes[step.stage] = step.timestamp;
        }
      }
      existingTimes[payload.stage] = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      incident.timeline = buildTimeline(payload.stage, existingTimes);

      if (payload.stage === 'Completed') {
        incident.status = 'Completed';
        incident.etaMinutes = 0;
      } else if (payload.stage === 'Acknowledged' && incident.status === 'Assigned') {
        incident.status = 'Acknowledged';
      } else if (
        payload.stage === 'En Route' ||
        payload.stage === 'Arrived at Scene' ||
        payload.stage === 'Responding'
      ) {
        incident.status = 'In Progress';
      }
    }
    if (typeof payload.fieldNotes === 'string' && payload.fieldNotes.trim()) {
      incident.fieldNotes = payload.fieldNotes.trim();
    }
    return incident;
  }

  toggleChecklist(id: string, checklistId: string): Incident {
    const incident = this.getIncidentById(id);
    incident.checklists = incident.checklists.map((item) =>
      item.id === checklistId ? {...item, checked: !item.checked} : item,
    );
    return incident;
  }

  createReport(payload: {
    incidentId: string;
    finalStatus: string;
    peopleEvacuated: number;
    medicalCasesAssisted: number;
    damagedInfrastructure: number;
    summary: string;
    followUpNotes: string;
    photoName?: string;
  }): ResolutionReport {
    const incident = this.snapshot.incidents.find(
      (i) => i.id === payload.incidentId,
    );
    const nextNumber = 409 + this.snapshot.reports.length - 3;
    const newReport: ResolutionReport = {
      id: `REP-${nextNumber}`,
      incidentId: payload.incidentId,
      emergencyType: incident ? incident.title : payload.incidentId,
      finalStatus: payload.finalStatus,
      resolutionStatus: payload.finalStatus.includes('Resolved')
        ? 'Evacuation Complete'
        : 'Monitoring Active',
      submittedBy: this.snapshot.team.leader,
      date: 'Dec 11, 2026',
      reviewStatus: 'Pending Review',
      peopleEvacuated: Number(payload.peopleEvacuated) || 0,
      medicalCasesAssisted: Number(payload.medicalCasesAssisted) || 0,
      damagedInfrastructure: Number(payload.damagedInfrastructure) || 0,
      summary: payload.summary,
      followUpNotes: payload.followUpNotes,
      photoName: payload.photoName,
    };
    this.snapshot.reports = [newReport, ...this.snapshot.reports];
    if (incident && payload.finalStatus.includes('Resolved')) {
      this.updateIncidentStatus(incident.id, {
        stage: 'Completed',
        status: 'Completed',
      });
    }
    return newReport;
  }

  markNotificationRead(id: string): PortalNotification[] {
    this.snapshot.notifications = this.snapshot.notifications.map((n) =>
      n.id === id ? {...n, unread: false} : n,
    );
    return this.snapshot.notifications;
  }

  markAllNotificationsRead(): PortalNotification[] {
    this.snapshot.notifications = this.snapshot.notifications.map((n) => ({
      ...n,
      unread: false,
    }));
    return this.snapshot.notifications;
  }

  updateNotificationPreferences(
    prefs: Partial<NotificationPreferences>,
  ): NotificationPreferences {
    this.snapshot.preferences = {
      ...this.snapshot.preferences,
      ...prefs,
    };
    return this.snapshot.preferences;
  }

  updateTeamAvailability(availability: TeamAvailability) {
    this.snapshot.team.availability = availability;
    return this.snapshot.team;
  }
}

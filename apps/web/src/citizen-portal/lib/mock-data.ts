import type { CitizenNotification } from '../types/notification.types';
import type { CitizenReport } from '../types/report.types';
import type { MapZone } from '../types/location.types';

// Synthetic demonstration data only.
export const mockReports: CitizenReport[] = [
  {
    id: '6f1b0c52-3d0e-4c1b-9a55-0f5f7f4b1a01',
    category: 'FLOOD',
    type: 'Flash Flood',
    urgency: 'Critical',
    description:
      'Water is knee-deep across the road near the market and is still rising. Motorbikes cannot pass.',
    status: 'IN_PROGRESS',
    latitude: 13.0957,
    longitude: 103.2022,
    locationText: 'Riverside road near the market, Battambang',
    createdAt: '2026-12-17T01:15:00.000Z',
    updatedAt: '2026-12-17T04:40:00.000Z',
    history: [
      { status: 'SUBMITTED', at: '2026-12-17T01:15:00.000Z' },
      { status: 'VERIFIED', at: '2026-12-17T02:05:00.000Z' },
      { status: 'ASSIGNED', at: '2026-12-17T02:30:00.000Z' },
      { status: 'IN_PROGRESS', at: '2026-12-17T04:40:00.000Z' },
    ],
  },
  {
    id: 'a41d7e90-3d0e-4c1b-9a55-0f5f7f4b1a02',
    category: 'FLOOD',
    type: 'Flash Flood',
    urgency: 'High',
    description: 'The drain is blocked and water is entering houses on our street.',
    status: 'SUBMITTED',
    latitude: null,
    longitude: null,
    locationText: 'Street near the primary school, Sen Sok, Phnom Penh',
    createdAt: '2026-12-18T03:20:00.000Z',
    updatedAt: '2026-12-18T03:20:00.000Z',
    history: [{ status: 'SUBMITTED', at: '2026-12-18T03:20:00.000Z' }],
  },
  {
    id: '2c98f3b7-3d0e-4c1b-9a55-0f5f7f4b1a03',
    category: 'FLOOD',
    type: 'Road Blocked',
    urgency: 'Moderate',
    description: 'Flood water covered the path beside the canal after last night’s rain.',
    status: 'RESOLVED',
    latitude: 10.6104,
    longitude: 104.1814,
    locationText: 'Canal path, Kampot',
    createdAt: '2026-12-12T23:50:00.000Z',
    updatedAt: '2026-12-14T09:10:00.000Z',
    history: [
      { status: 'SUBMITTED', at: '2026-12-12T23:50:00.000Z' },
      { status: 'VERIFIED', at: '2026-12-13T01:30:00.000Z' },
      { status: 'ASSIGNED', at: '2026-12-13T02:00:00.000Z' },
      { status: 'IN_PROGRESS', at: '2026-12-13T04:15:00.000Z' },
      {
        status: 'RESOLVED',
        at: '2026-12-14T09:10:00.000Z',
        note: 'Water receded and the path was cleared.',
      },
    ],
  },
  {
    id: 'e05a6d14-3d0e-4c1b-9a55-0f5f7f4b1a04',
    category: 'FLOOD',
    type: 'Flash Flood',
    urgency: 'Moderate',
    description: 'There is some water on the road after the rain.',
    status: 'REJECTED',
    latitude: 11.5564,
    longitude: 104.9282,
    locationText: null,
    createdAt: '2026-12-10T06:00:00.000Z',
    updatedAt: '2026-12-10T08:25:00.000Z',
    history: [
      { status: 'SUBMITTED', at: '2026-12-10T06:00:00.000Z' },
      {
        status: 'REJECTED',
        at: '2026-12-10T08:25:00.000Z',
        note: 'Not enough detail to confirm flooding at this location.',
      },
    ],
  },
];

// No API provides warnings, river levels or shelters, so these appear in demo
// mode only and are labelled as sample data on every screen.
/** The API user has neither of these. */
export const sampleContacts = {
  phone: '+855 12 345 678',
  emergencyContact: 'Dara Sok (Family)',
};

export const sampleWarning = {
  title: 'Prek Thnot River, Kampong Speu',
  message:
    'Water level reached 5.42m, above the 5.20m danger mark. Avoid low-lying bridges along National Road 4.',
};

export const sampleRegionalStatus = [
  {
    label: 'Mekong Level',
    value: '4.35m',
    note: 'Normal',
    noteClass: 'bg-amber-50 text-amber-800',
  },
  {
    label: 'Open Shelters',
    value: '14',
    note: 'Available',
    noteClass: 'bg-emerald-50 text-emerald-700',
  },
  { label: 'Response', value: '~14m', note: 'Avg ETA', noteClass: 'bg-blue-50 text-blue-700' },
];

export const sampleZones: MapZone[] = [
  {
    id: 'ZONE-01',
    category: 'Danger Zone',
    title: 'Prek Thnot Basin, Kampong Speu',
    metricLabel: '5.42m level',
    description: 'Road closure along National Road 4 km 42–46. Use the elevated detour.',
    latitude: 11.4533,
    longitude: 104.5209,
  },
  {
    id: 'ZONE-02',
    category: 'Safe Shelter',
    title: 'Wat Phnom Community Relief Center',
    metricLabel: '140 / 300 capacity',
    description: 'Daun Penh, Phnom Penh. Clean water, medical aid, dry shelter.',
    latitude: 11.5761,
    longitude: 104.9231,
  },
  {
    id: 'ZONE-03',
    category: 'Watch Advisory',
    title: 'Ta Khmau Riverside, Kandal',
    metricLabel: '4.35m level',
    description: 'Moderate river rise observed. Keep an emergency kit ready.',
    latitude: 11.4833,
    longitude: 104.95,
  },
];

export const sampleAlerts: Omit<CitizenNotification, 'unread'>[] = [
  {
    id: 'sample-flood-warning',
    badge: 'Critical Warning',
    severity: 'critical',
    title: 'Prek Thnot River Flood Alert (sample)',
    message:
      'Water level reached 5.42m in Kampong Speu. Move vehicles near low-lying roads to higher ground.',
    at: '2026-12-18T04:00:00.000Z',
  },
  {
    id: 'sample-weather-advisory',
    badge: 'Weather Advisory',
    severity: 'warning',
    title: 'Heavy Rain Expected in Phnom Penh (sample)',
    message: 'Heavy rain may cause local street flooding this evening.',
    at: '2026-12-16T08:00:00.000Z',
  },
];

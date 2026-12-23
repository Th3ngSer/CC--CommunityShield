import type { AdminIncident } from '../types/types';

export const CAMBODIA_CENTER: [number, number] = [12.5657, 104.991];

// Approximate provincial capitals. Mock incidents have no coordinates (and
// IncidentSummary coordinates are optional), so those pins are placed by province.
const PROVINCE_POSITIONS: Record<string, [number, number]> = {
  'Banteay Meanchey': [13.586, 102.973],
  Battambang: [13.095, 103.202],
  Pursat: [12.538, 103.919],
  'Siem Reap': [13.362, 103.86],
  'Kampong Thom': [12.712, 104.889],
  'Kampong Cham': [11.993, 105.464],
  'Kampong Chhnang': [12.25, 104.666],
  'Kampong Speu': [11.453, 104.521],
  'Phnom Penh': [11.556, 104.928],
  Kandal: [11.483, 104.947],
  'Prey Veng': [11.486, 105.325],
  Takeo: [10.991, 104.785],
  'Koh Kong': [11.615, 102.983],
};

// Stays a non-negative safe integer: the modulus keeps result * 31 well below 2^53.
function hash(value: string) {
  let result = 0;
  for (const char of value) result = (result * 31 + char.charCodeAt(0)) % 2_147_483_647;
  return result;
}

/** [latitude, longitude] for the incident's pin. */
export function incidentMapPosition(incident: AdminIncident): [number, number] {
  if (incident.latitude !== undefined && incident.longitude !== undefined) {
    return [incident.latitude, incident.longitude];
  }
  const [lat, lng] = PROVINCE_POSITIONS[incident.province] ?? CAMBODIA_CENTER;
  // Small stable offset (about 3 km) so incidents in the same province don't overlap.
  const h = hash(incident.id);
  return [lat + ((h % 7) - 3) * 0.01, lng + (((h >> 3) % 7) - 3) * 0.01];
}

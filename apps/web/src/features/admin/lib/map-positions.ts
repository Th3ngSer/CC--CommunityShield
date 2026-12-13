import type { AdminIncident } from '../types/types';

// Approximate province centres on the stylised 0-100 map in
// cambodia-national-map.tsx. Incidents have no coordinates in the mock data
// (and IncidentSummary coordinates are optional), so pins are placed by province.
const PROVINCE_POSITIONS: Record<string, { x: number; y: number }> = {
  'Banteay Meanchey': { x: 22, y: 30 },
  Battambang: { x: 22, y: 41 },
  Pursat: { x: 30, y: 54 },
  'Siem Reap': { x: 46, y: 31 },
  'Kampong Thom': { x: 52, y: 42 },
  'Kampong Cham': { x: 66, y: 47 },
  'Kampong Chhnang': { x: 44, y: 56 },
  'Kampong Speu': { x: 42, y: 66 },
  'Phnom Penh': { x: 54, y: 65 },
  Kandal: { x: 56, y: 71 },
  'Prey Veng': { x: 64, y: 66 },
  Takeo: { x: 50, y: 77 },
  'Koh Kong': { x: 24, y: 66 },
};

const FALLBACK = { x: 48, y: 52 };

// Stays a non-negative safe integer: the modulus keeps result * 31 well below 2^53.
function hash(value: string) {
  let result = 0;
  for (const char of value) result = (result * 31 + char.charCodeAt(0)) % 2_147_483_647;
  return result;
}

export function incidentMapPosition(incident: AdminIncident) {
  const base = PROVINCE_POSITIONS[incident.province] ?? FALLBACK;
  // Small stable offset so incidents in the same province don't overlap.
  const h = hash(incident.id);
  return {
    x: base.x + ((h % 7) - 3) * 0.9,
    y: base.y + (((h >> 3) % 7) - 3) * 0.9,
  };
}

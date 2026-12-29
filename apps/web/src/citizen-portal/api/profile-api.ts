import { fetchCurrentUser, USE_MOCK as AUTH_USE_MOCK } from '@/auth/api/auth-api';
import { sampleContacts } from '../lib/mock-data';
import type { CitizenProfile, ProfileValues } from '../types/profile.types';
import { USE_MOCK } from './report-api';

// docs/api.md has no endpoint that changes a user, so a profile can be edited in
// demo mode only. The changes stay in this browser tab, like the demo accounts.
export const CAN_EDIT_PROFILE = USE_MOCK && AUTH_USE_MOCK;

const storageKey = (userId: string) => `communityshield.citizen.profile.${userId}`;

// Used when storage is missing (tests) or blocked (privacy settings).
const memory = new Map<string, string>();

function readChanges(userId: string): Partial<ProfileValues> {
  const key = storageKey(userId);
  try {
    const stored = typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(key);
    return JSON.parse(stored ?? memory.get(key) ?? '{}') as Partial<ProfileValues>;
  } catch {
    return JSON.parse(memory.get(key) ?? '{}') as Partial<ProfileValues>;
  }
}

export async function fetchProfile(): Promise<CitizenProfile> {
  const user = await fetchCurrentUser();
  if (!USE_MOCK) return user;
  return { ...user, ...sampleContacts, ...(CAN_EDIT_PROFILE ? readChanges(user.id) : {}) };
}

export function saveProfile(userId: string, values: ProfileValues): void {
  if (!CAN_EDIT_PROFILE) throw new Error('Your profile cannot be changed yet.');
  const key = storageKey(userId);
  const raw = JSON.stringify(values);
  memory.set(key, raw);
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(key, raw);
  } catch {
    // Keep the in-memory value.
  }
}

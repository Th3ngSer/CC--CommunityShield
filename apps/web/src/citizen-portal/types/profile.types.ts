import type { User } from '@/auth/api/auth-api';

export interface ProfileValues {
  displayName: string;
  phone: string;
  emergencyContact: string;
}

/** The API user has no phone or emergency contact, so they exist in demo mode only. */
export type CitizenProfile = User & Partial<ProfileValues>;

export type ProfileErrors = Partial<Record<keyof ProfileValues, string>>;

import type { UserRole } from '@communityshield/contracts';

import { apiRequest } from '@/shared/lib/api/client';

// The auth endpoints in docs/api.md are not implemented yet. In demo mode no
// account is created and no password is checked or sent anywhere. The CSRF token
// still has to be added here once the auth owner decides how it is delivered.
export const USE_MOCK = process.env.NEXT_PUBLIC_CITIZEN_USE_MOCK !== 'false';

/** UserView in docs/api.md. */
export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

const DEMO_CITIZEN: User = {
  id: '0d7c2a1e-55b4-4d0b-8a3e-2f9f6f1c0001',
  email: 'citizen@example.com',
  displayName: 'Demo Citizen',
  role: 'CITIZEN',
  createdAt: '2026-12-01T02:00:00.000Z',
};

export interface RegisterInput {
  displayName: string;
  email: string;
  password: string;
}

export async function register(input: RegisterInput): Promise<void> {
  if (USE_MOCK) return;
  await apiRequest<User>('/auth/register', { method: 'POST', body: JSON.stringify(input) });
}

export async function loginCitizen(email: string, password: string): Promise<void> {
  if (USE_MOCK) return;
  const user = await apiRequest<User>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (user.role !== 'CITIZEN') {
    await logout();
    throw new Error('This is not a citizen account.');
  }
}

export async function fetchCurrentUser(): Promise<User> {
  return USE_MOCK ? DEMO_CITIZEN : apiRequest<User>('/auth/me');
}

export async function logout(): Promise<void> {
  if (USE_MOCK) return;
  // Returns 204 without a body, which apiRequest cannot parse.
  const response = await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
  if (!response.ok) throw new Error('Sign out failed. Try again.');
}

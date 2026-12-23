import { ApiError, apiRequest } from '@/shared/lib/api/client';
import {
  MockAuthError,
  mockCurrentUser,
  mockLogin,
  mockLogout,
  mockRegister,
  type User,
} from './mock-auth';

export type { User } from './mock-auth';

// The auth endpoints in docs/api.md are not implemented in the API yet, so the
// mock in mock-auth.ts is used until NEXT_PUBLIC_AUTH_USE_MOCK=false. The CSRF
// token still has to be added here once the auth owner decides how it is
// delivered (GET /auth/csrf is only proposed).
export const USE_MOCK = process.env.NEXT_PUBLIC_AUTH_USE_MOCK !== 'false';

export interface RegisterInput {
  displayName: string;
  email: string;
  password: string;
}

/** Thrown when nobody is signed in (401), so guards can send people to /login. */
export class NotSignedInError extends Error {
  constructor() {
    super('Not signed in.');
    this.name = 'NotSignedInError';
  }
}

function statusOf(error: unknown) {
  if (error instanceof ApiError || error instanceof MockAuthError) return error.status;
  return null;
}

/** Signs in any role. The role comes from the server, never from the form. */
export async function login(email: string, password: string): Promise<User> {
  try {
    if (USE_MOCK) return await mockLogin(email, password);
    return await apiRequest<User>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim(), password }),
    });
  } catch (error) {
    const status = statusOf(error);
    if (status === 401 || status === 400) throw new Error('Incorrect email or password.');
    if (status === 429) throw new Error('Too many attempts. Wait a moment and try again.');
    throw error;
  }
}

/**
 * Public registration. The body has no role field: the API assigns CITIZEN
 * and rejects unknown fields, so a client cannot ask for ADMIN or RESPONDER.
 */
export async function register(input: RegisterInput): Promise<void> {
  const body: RegisterInput = {
    displayName: input.displayName.trim(),
    email: input.email.trim(),
    password: input.password,
  };
  try {
    if (USE_MOCK) await mockRegister(body);
    else await apiRequest<User>('/auth/register', { method: 'POST', body: JSON.stringify(body) });
  } catch (error) {
    const status = statusOf(error);
    if (status === 409) throw new Error('An account with this email already exists.');
    if (status === 429) throw new Error('Too many attempts. Wait a moment and try again.');
    throw error;
  }
}

export async function fetchCurrentUser(): Promise<User> {
  try {
    return USE_MOCK ? await mockCurrentUser() : await apiRequest<User>('/auth/me');
  } catch (error) {
    if (statusOf(error) === 401) throw new NotSignedInError();
    throw error;
  }
}

export async function logout(): Promise<void> {
  if (USE_MOCK) return mockLogout();
  // Returns 204 without a body, which apiRequest cannot parse.
  const response = await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
  if (!response.ok) throw new Error('Sign out failed. Try again.');
}

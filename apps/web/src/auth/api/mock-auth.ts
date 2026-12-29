import type { UserRole } from '@communityshield/contracts';

/**
 * Stand-in for the auth endpoints in docs/api.md until the API implements
 * them. Nothing leaves the browser: no password is stored or checked, and the
 * "session" is the signed-in user kept in sessionStorage for this tab only.
 * Real security comes from the API; this only lets the portals be demoed.
 */

/** UserView in docs/api.md. */
export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

export class MockAuthError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 409,
  ) {
    super(message);
    this.name = 'MockAuthError';
  }
}

/** Demo accounts, one per role. Any password signs them in. */
export const DEMO_ACCOUNTS: readonly User[] = [
  {
    id: '0d7c2a1e-55b4-4d0b-8a3e-2f9f6f1c0101',
    email: 'admin@communityshield.demo',
    displayName: 'Demo Administrator',
    role: 'ADMIN',
    createdAt: '2026-12-01T01:00:00.000Z',
  },
  {
    id: '0d7c2a1e-55b4-4d0b-8a3e-2f9f6f1c0102',
    email: 'responder@communityshield.demo',
    displayName: 'Demo Responder',
    role: 'RESPONDER',
    createdAt: '2026-12-01T01:00:00.000Z',
  },
  {
    id: '0d7c2a1e-55b4-4d0b-8a3e-2f9f6f1c0103',
    email: 'citizen@communityshield.demo',
    displayName: 'Demo Citizen',
    role: 'CITIZEN',
    createdAt: '2026-12-01T01:00:00.000Z',
  },
];

const SESSION_KEY = 'communityshield.mock-auth.session';
const ACCOUNTS_KEY = 'communityshield.mock-auth.accounts';

// Fallback when sessionStorage is missing (tests) or blocked (privacy settings).
const memory = new Map<string, string>();

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw =
      typeof sessionStorage === 'undefined' ? memory.get(key) : sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  const raw = JSON.stringify(value);
  try {
    if (typeof sessionStorage === 'undefined') memory.set(key, raw);
    else sessionStorage.setItem(key, raw);
  } catch {
    memory.set(key, raw);
  }
}

function removeKey(key: string) {
  memory.delete(key);
  try {
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(key);
  } catch {
    // Nothing to clear when storage is blocked.
  }
}

const normalize = (email: string) => email.trim().toLowerCase();

function findAccount(email: string): User | undefined {
  const registered = readJson<User[]>(ACCOUNTS_KEY, []);
  return [...DEMO_ACCOUNTS, ...registered].find((account) => account.email === normalize(email));
}

export async function mockLogin(email: string, password: string): Promise<User> {
  const account = password ? findAccount(email) : undefined;
  if (!account) throw new MockAuthError('Incorrect email or password.', 401);
  writeJson(SESSION_KEY, account);
  return account;
}

/** Public registration: the role is always CITIZEN, whatever the caller sends. */
export async function mockRegister(input: {
  displayName: string;
  email: string;
  password: string;
}): Promise<User> {
  if (findAccount(input.email)) {
    throw new MockAuthError('An account with this email already exists.', 409);
  }
  const account: User = {
    id: crypto.randomUUID(),
    email: normalize(input.email),
    displayName: input.displayName.trim(),
    role: 'CITIZEN',
    createdAt: new Date().toISOString(),
  };
  writeJson(ACCOUNTS_KEY, [...readJson<User[]>(ACCOUNTS_KEY, []), account]);
  return account;
}

export async function mockCurrentUser(): Promise<User> {
  const user = readJson<User | null>(SESSION_KEY, null);
  if (!user) throw new MockAuthError('Not signed in.', 401);
  return user;
}

export async function mockLogout(): Promise<void> {
  removeKey(SESSION_KEY);
}

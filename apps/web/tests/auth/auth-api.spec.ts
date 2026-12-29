import {
  fetchCurrentUser,
  login,
  logout,
  NotSignedInError,
  register,
  USE_MOCK,
  type RegisterInput,
} from '@/auth/api/auth-api';

// NEXT_PUBLIC_AUTH_USE_MOCK is unset in tests, so this exercises the mock service.
describe('auth service (mock mode)', () => {
  afterEach(async () => {
    await logout();
  });

  it('runs in mock mode by default', () => {
    expect(USE_MOCK).toBe(true);
  });

  it.each([
    ['admin@communityshield.demo', 'ADMIN'],
    ['responder@communityshield.demo', 'RESPONDER'],
    ['citizen@communityshield.demo', 'CITIZEN'],
  ])('signs in %s as %s through the same login', async (email, role) => {
    const user = await login(email, 'any-password');
    expect(user.role).toBe(role);
    await expect(fetchCurrentUser()).resolves.toMatchObject({ email, role });
  });

  it('rejects an unknown account or an empty password', async () => {
    await expect(login('nobody@example.com', 'secret-123')).rejects.toThrow(
      'Incorrect email or password.',
    );
    await expect(login('admin@communityshield.demo', '')).rejects.toThrow(
      'Incorrect email or password.',
    );
  });

  it('reports nobody signed in after logout', async () => {
    await login('citizen@communityshield.demo', 'x');
    await logout();
    await expect(fetchCurrentUser()).rejects.toBeInstanceOf(NotSignedInError);
  });

  it('registers a citizen who can then sign in', async () => {
    await register({
      displayName: 'Dara Kim',
      email: 'Dara@Example.com',
      password: 'flood-safe-1',
    });
    const user = await login('dara@example.com', 'flood-safe-1');
    expect(user).toMatchObject({ displayName: 'Dara Kim', role: 'CITIZEN' });
  });

  it('always creates a CITIZEN, even if a role is smuggled into the request', async () => {
    const smuggled = {
      displayName: 'Mallory',
      email: 'mallory@example.com',
      password: 'flood-safe-1',
      role: 'ADMIN',
    } as RegisterInput;
    await register(smuggled);
    await expect(login('mallory@example.com', 'x')).resolves.toMatchObject({ role: 'CITIZEN' });
  });

  it('rejects a duplicate email', async () => {
    await expect(
      register({
        displayName: 'Copy',
        email: 'admin@communityshield.demo',
        password: 'flood-safe-1',
      }),
    ).rejects.toThrow('An account with this email already exists.');
  });
});

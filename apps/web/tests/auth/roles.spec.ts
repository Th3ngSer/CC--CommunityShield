import { landingPath, ROLE_HOME } from '@/auth/lib/roles';

describe('landingPath', () => {
  it('sends each role to its own portal', () => {
    expect(landingPath('ADMIN')).toBe('/admin');
    expect(landingPath('RESPONDER')).toBe('/responder');
    expect(landingPath('CITIZEN')).toBe('/citizen');
    expect(ROLE_HOME).toEqual({ ADMIN: '/admin', RESPONDER: '/responder', CITIZEN: '/citizen' });
  });

  it('returns to the requested page inside the same portal', () => {
    expect(landingPath('ADMIN', '/admin/incidents/INC-003')).toBe('/admin/incidents/INC-003');
    expect(landingPath('ADMIN', '/admin/incidents?q=Kandal')).toBe('/admin/incidents?q=Kandal');
    expect(landingPath('CITIZEN', '/citizen')).toBe('/citizen');
  });

  it("ignores a page in another role's portal", () => {
    expect(landingPath('CITIZEN', '/admin/dashboard')).toBe('/citizen');
    expect(landingPath('RESPONDER', '/citizen/home')).toBe('/responder');
    expect(landingPath('ADMIN', '/administrator')).toBe('/admin');
  });

  it.each(['//evil.example/admin', 'https://evil.example/admin', '/\\evil.example', 'admin', ''])(
    'ignores the unsafe next value %p',
    (next) => {
      expect(landingPath('ADMIN', next)).toBe('/admin');
    },
  );
});

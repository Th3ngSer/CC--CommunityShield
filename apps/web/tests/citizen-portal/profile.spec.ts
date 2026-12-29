import { login, logout } from '@/auth/api/auth-api';
import { fetchProfile, saveProfile } from '@/citizen-portal/api/profile-api';
import { KH_ERRORS } from '@/citizen-portal/lib/translations';
import { validateProfile } from '@/citizen-portal/lib/validation';

const valid = { displayName: 'Dara Kim', phone: '+855 12 345 678', emergencyContact: '' };

describe('validateProfile', () => {
  it('accepts a name with optional contact details', () => {
    expect(validateProfile(valid)).toEqual({});
    expect(validateProfile({ ...valid, phone: '' })).toEqual({});
    expect(validateProfile({ ...valid, phone: '012-345-678' })).toEqual({});
  });

  it.each([
    ['displayName', '  '],
    ['displayName', 'a'.repeat(101)],
    ['phone', '12345'],
    ['phone', 'call me 012345678'],
    ['phone', '1234567890123456'],
    ['emergencyContact', 'a'.repeat(101)],
  ])('rejects %s "%s" with a message that has a Khmer version', (field, value) => {
    const errors = validateProfile({ ...valid, [field]: value });
    expect(Object.keys(errors)).toEqual([field]);
    expect(Object.values(errors).filter((message) => !(message in KH_ERRORS))).toEqual([]);
  });
});

describe('saved profile (demo mode)', () => {
  it('keeps changes for that account only and leaves the rest of the user alone', async () => {
    await login('citizen@communityshield.demo', 'x');
    const before = await fetchProfile();
    saveProfile(before.id, valid);
    expect(await fetchProfile()).toEqual({ ...before, ...valid });

    await logout();
    await login('responder@communityshield.demo', 'x');
    expect((await fetchProfile()).displayName).toBe('Demo Responder');
    await logout();
  });
});

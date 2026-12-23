import { validateLogin, validateRegistration, type RegisterValues } from '@/auth/lib/validation';

const valid: RegisterValues = {
  displayName: 'Sokha Chan',
  email: 'sokha@example.com',
  password: 'flood-safe-1',
  confirmPassword: 'flood-safe-1',
  acceptedTerms: true,
};

describe('validateRegistration', () => {
  it('accepts a complete form', () => {
    expect(validateRegistration(valid)).toBeNull();
  });

  it.each<[string, Partial<RegisterValues>, string]>([
    ['missing name', { displayName: '  ' }, 'Enter your name.'],
    ['long name', { displayName: 'a'.repeat(101) }, 'Keep your name under 100 characters.'],
    ['bad email', { email: 'sokha@' }, 'Enter a valid email address.'],
    ['missing password', { password: '', confirmPassword: '' }, 'Enter your password.'],
    [
      'short password',
      { password: 'short', confirmPassword: 'short' },
      'Use a password of at least 8 characters.',
    ],
    ['different passwords', { confirmPassword: 'flood-safe-2' }, 'Passwords do not match.'],
    ['terms not accepted', { acceptedTerms: false }, 'Accept the terms to create an account.'],
  ])('rejects %s', (_case, change, message) => {
    expect(validateRegistration({ ...valid, ...change })).toBe(message);
  });
});

describe('validateLogin', () => {
  it('accepts an email and password', () => {
    expect(validateLogin({ email: ' admin@example.com ', password: 'x' })).toBeNull();
  });

  it('rejects a bad email or empty password', () => {
    expect(validateLogin({ email: 'admin', password: 'x' })).toBe('Enter a valid email address.');
    expect(validateLogin({ email: 'admin@example.com', password: '' })).toBe(
      'Enter your password.',
    );
  });
});

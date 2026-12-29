// Provisional: the auth owner still has to decide the password policy (docs/api.md).
export const PASSWORD_MIN = 8;
export const NAME_MAX = 100;

// Practical check only; the API validates the address again. Plain string checks
// instead of a regex, so the input cannot cause backtracking.
function isEmail(value: string): boolean {
  if (/\s/.test(value)) return false;
  const at = value.indexOf('@');
  if (at < 1 || at !== value.lastIndexOf('@')) return false;
  const domain = value.slice(at + 1);
  const dot = domain.lastIndexOf('.');
  return dot > 0 && dot < domain.length - 1;
}

export interface LoginValues {
  email: string;
  password: string;
}

export interface RegisterValues extends LoginValues {
  displayName: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

/** The first problem with the sign-in form, or null. Messages have Khmer versions. */
export function validateLogin({ email, password }: LoginValues): string | null {
  if (!isEmail(email.trim())) return 'Enter a valid email address.';
  if (!password) return 'Enter your password.';
  return null;
}

/** The first problem with the registration form, or null. Messages have Khmer versions. */
export function validateRegistration(values: RegisterValues): string | null {
  const name = values.displayName.trim();
  if (!name) return 'Enter your name.';
  if (name.length > NAME_MAX) return 'Keep your name under 100 characters.';
  if (!isEmail(values.email.trim())) return 'Enter a valid email address.';
  if (!values.password) return 'Enter your password.';
  if (values.password.length < PASSWORD_MIN) return 'Use a password of at least 8 characters.';
  if (values.password !== values.confirmPassword) return 'Passwords do not match.';
  if (!values.acceptedTerms) return 'Accept the terms to create an account.';
  return null;
}

'use client';

import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { FloodScene } from '@/citizen-portal/components/flood-scene';
import { FIELD_CLASS, LABEL_CLASS } from '@/citizen-portal/components/form-styles';
import { login, register, USE_MOCK } from '../api/auth-api';
import { DEMO_ACCOUNTS } from '../api/mock-auth';
import { landingPath } from '../lib/roles';
import { NAME_MAX, PASSWORD_MIN, validateLogin, validateRegistration } from '../lib/validation';

const UNKNOWN_ERROR = 'Something went wrong. Try again.';

const COPY = {
  login: {
    title: 'Log in to CommunityShield',
    subtitle: 'Enter your email and password. You will be taken to your portal.',
    submit: 'Log in',
    switchText: "Don't have an account?",
    switchLabel: 'Register',
    switchHref: '/register',
  },
  register: {
    title: 'Create your account',
    subtitle: 'Register to report incidents in your community and follow their status.',
    submit: 'Register',
    switchText: 'Already have an account?',
    switchLabel: 'Log in',
    switchHref: '/login',
  },
} as const;

const demoEmail = (role: string) => DEMO_ACCOUNTS.find((account) => account.role === role)?.email;

interface AuthFormProps {
  mode: 'login' | 'register';
  /** Page to return to after sign-in, if it belongs to the user's portal. */
  next?: string;
  /** Shows the "account created" message after registration. */
  registered?: boolean;
}

export function AuthForm({ mode, next, registered = false }: AuthFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = COPY[mode];
  const registering = mode === 'register';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? '');
    const values = {
      displayName: field('displayName'),
      email: field('email'),
      password: field('password'),
      confirmPassword: field('confirmPassword'),
      acceptedTerms: form.get('acceptedTerms') === 'on',
    };

    // Checked here so every problem is shown the same way in the form.
    const problem = registering ? validateRegistration(values) : validateLogin(values);
    if (problem) {
      setError(problem);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (registering) {
        // The form never sends a role; registration always creates a citizen.
        await register(values);
        router.push('/login?registered=1');
      } else {
        const user = await login(values.email, values.password);
        router.replace(landingPath(user.role, next));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : UNKNOWN_ERROR);
      setSubmitting(false);
    }
  };

  const toggleLabel = showPassword ? 'Hide password' : 'Show password';

  const passwordField = (name: 'password' | 'confirmPassword', label: string) => (
    <div>
      <label htmlFor={name} className={LABEL_CLASS}>
        {label}
      </label>
      <div className="relative">
        <Input
          id={name}
          name={name}
          type={showPassword ? 'text' : 'password'}
          required
          minLength={registering ? PASSWORD_MIN : undefined}
          autoComplete={registering ? 'new-password' : 'current-password'}
          className={`${FIELD_CLASS} pr-11`}
        />
        {name === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={toggleLabel}
            aria-pressed={showPassword}
            title={toggleLabel}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="citizen-portal flex min-h-screen flex-col items-center justify-center bg-linear-to-br from-sky-100 via-blue-50 to-cyan-100 px-4 py-10 text-slate-900">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-5">
          <Link href="/" className="font-bold text-blue-700 hover:underline">
            CommunityShield
          </Link>
        </div>
        <FloodScene className="mb-4 w-full rounded-2xl bg-sky-100" />
        <h1 className="m-0 max-w-none text-2xl font-bold leading-snug text-slate-900">
          {copy.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{copy.subtitle}</p>

        {registered && !registering && (
          <p
            role="status"
            className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          >
            Account created. Log in to continue.
          </p>
        )}
        {USE_MOCK && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-100 px-3 py-2 text-sm text-amber-800">
            {registering
              ? 'Demo mode: the account is kept only in this browser tab. Do not enter a real password.'
              : `Demo mode: log in as ${demoEmail('ADMIN')}, ${demoEmail('RESPONDER')} or ${demoEmail('CITIZEN')} with any password. Nothing is sent to a server.`}
          </p>
        )}

        <form noValidate onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-4">
          {registering && (
            <div>
              <label htmlFor="displayName" className={LABEL_CLASS}>
                Full name
              </label>
              <Input
                id="displayName"
                name="displayName"
                required
                maxLength={NAME_MAX}
                autoComplete="name"
                className={FIELD_CLASS}
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className={LABEL_CLASS}>
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className={FIELD_CLASS}
            />
          </div>
          {passwordField('password', 'Password')}
          {registering && passwordField('confirmPassword', 'Confirm password')}

          {registering && (
            <label className="flex items-start gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                name="acceptedTerms"
                required
                className="mt-1 h-4 w-4 shrink-0"
              />
              <span>
                I agree to the terms: CommunityShield is an academic prototype, not an official
                emergency service, and I will only send honest reports.
              </span>
            </label>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}
          <Button type="submit" loading={submitting} className="w-full">
            {copy.submit}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {copy.switchText}{' '}
          <Link href={copy.switchHref} className="font-semibold text-blue-700 hover:underline">
            {copy.switchLabel}
          </Link>
        </p>
      </div>
      <p className="mt-5 max-w-md text-center text-xs text-slate-600">
        Academic prototype. Not an official emergency service: sending a report does not call real
        help.
      </p>
    </div>
  );
}

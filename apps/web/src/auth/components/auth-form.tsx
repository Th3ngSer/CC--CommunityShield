'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { FloodScene } from '@/citizen-portal/components/flood-scene';
import { FIELD_CLASS, LABEL_CLASS } from '@/citizen-portal/components/form-styles';
import { LanguageToggle } from '@/citizen-portal/components/language-toggle';
import { useTranslation } from '@/citizen-portal/hooks/use-translation';
import { UNKNOWN_ERROR } from '@/citizen-portal/lib/translations';
import { loginCitizen, register, USE_MOCK } from '../api/auth-api';

// Provisional: the auth owner still has to decide the password policy.
const PASSWORD_MIN = 8;

const COPY = {
  login: {
    title: 'Citizen sign in',
    submit: 'Sign in',
    switchText: 'New here?',
    switchLabel: 'Create an account',
    switchHref: '/register',
  },
  register: {
    title: 'Create a citizen account',
    submit: 'Create account',
    switchText: 'Already have an account?',
    switchLabel: 'Sign in',
    switchHref: '/citizen/login',
  },
} as const;

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const { language, t, error: translateError } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = COPY[mode];
  const registering = mode === 'register';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const field = (name: string) => String(form.get(name) ?? '');
    const email = field('email').trim();
    const password = field('password');
    const displayName = field('displayName').trim();

    // Checked here, because the browser's own messages ignore the chosen language.
    let problem: string | null = null;
    if (registering && !displayName) problem = 'Enter your name.';
    else if (!emailInput.validity.valid) problem = 'Enter a valid email address.';
    else if (!password) problem = 'Enter your password.';
    else if (registering && password.length < PASSWORD_MIN) {
      problem = `Use a password of at least ${PASSWORD_MIN} characters.`;
    }
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      if (registering) await register({ displayName, email, password });
      else await loginCitizen(email, password);
      // Registration does not sign the citizen in unless the API says so.
      router.push(registering && !USE_MOCK ? '/citizen/login' : '/citizen/home');
    } catch (err) {
      setError(err instanceof Error ? err.message : UNKNOWN_ERROR);
      setSubmitting(false);
    }
  };

  return (
    <div
      lang={language === 'KH' ? 'km' : 'en'}
      className="citizen-portal flex min-h-screen flex-col items-center justify-center bg-linear-to-br from-sky-100 via-blue-50 to-cyan-100 px-4 py-10 text-slate-900"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link href="/" className="font-bold text-blue-700 hover:underline">
            CommunityShield
          </Link>
          <LanguageToggle />
        </div>
        <FloodScene className="mb-4 w-full rounded-2xl bg-sky-100" />
        <h1 className="m-0 max-w-none text-2xl font-bold leading-snug text-slate-900">
          {t(copy.title)}
        </h1>
        {USE_MOCK && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-100 px-3 py-2 text-sm text-amber-800">
            {t('Demo mode: no account is created or checked. Do not enter a real password.')}
          </p>
        )}

        <form noValidate onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-4">
          {registering && (
            <div>
              <label htmlFor="displayName" className={LABEL_CLASS}>
                {t('Name')}
              </label>
              <Input
                id="displayName"
                name="displayName"
                required
                maxLength={100}
                autoComplete="name"
                className={FIELD_CLASS}
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className={LABEL_CLASS}>
              {t('Email')}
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
          <div>
            <label htmlFor="password" className={LABEL_CLASS}>
              {t('Password')}
            </label>
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={registering ? PASSWORD_MIN : undefined}
              autoComplete={registering ? 'new-password' : 'current-password'}
              className={FIELD_CLASS}
            />
            <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
              />
              {t('Show password')}
            </label>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {translateError(error)}
            </p>
          )}
          <Button type="submit" loading={submitting} className="w-full">
            {t(copy.submit)}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {t(copy.switchText)}{' '}
          <Link href={copy.switchHref} className="font-semibold text-blue-700 hover:underline">
            {t(copy.switchLabel)}
          </Link>
        </p>
      </div>
      <p className="mt-5 max-w-md text-center text-xs text-slate-600">
        {t(
          'Academic prototype. Not an official emergency service: sending a report does not call real help.',
        )}
      </p>
    </div>
  );
}

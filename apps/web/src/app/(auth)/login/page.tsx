'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { login } from '@/admin-portal/api/api';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(email, password);
      router.push('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070E1A] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
            <ShieldCheck size={34} />
          </div>

          <h1 className="mt-5 text-3xl font-bold text-white">CommunityShield</h1>

          <p className="mt-2 text-slate-400">Administrator Portal</p>
        </div>

        <div className="rounded-xl border border-[#1D304D] bg-[#0F1D32] p-6 shadow-xl sm:p-8">
          <h2 className="text-xl font-semibold text-white">Admin Sign In</h2>

          <p className="mt-2 text-sm text-slate-400">
            Sign in with your authorized administrator account.
          </p>

          <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-300">
                Email Address
              </label>

              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="username"
                className="border-[#30445F] bg-[#0B1728] text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-300">
                Password
              </label>

              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="current-password"
                  className="border-[#30445F] bg-[#0B1728] pr-11 text-white placeholder:text-slate-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-400">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" loading={submitting}>
              Sign In
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
            <p className="text-center text-xs text-yellow-300">
              Authorized administrators only. Public registration is not available.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">CommunityShield · Admin Portal</p>

        <div className="mt-3 text-center">
          <Link href="/" className="text-xs text-slate-400 hover:text-white">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

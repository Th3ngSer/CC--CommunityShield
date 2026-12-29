import { AuthForm } from '@/auth/components/auth-form';

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[]; registered?: string | string[] }>;
}

/** The one sign-in page for citizens, responders and administrators. */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, registered } = await searchParams;
  return (
    <AuthForm
      mode="login"
      next={typeof next === 'string' ? next : undefined}
      registered={registered === '1'}
    />
  );
}

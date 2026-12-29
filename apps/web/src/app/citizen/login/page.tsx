import { redirect } from 'next/navigation';

// Everyone signs in on the shared /login page; kept so old links still work.
export default function CitizenLoginPage() {
  redirect('/login');
}

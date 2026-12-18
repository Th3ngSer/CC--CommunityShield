import Link from 'next/link';
import { HealthStatus } from '@/shared/components/health-status';

export default function HomePage() {
  return (
    <section className="container">
      <p className="eyebrow">Flood incident coordination prototype</p>
      <h1>Shared awareness for safer community response.</h1>
      <p className="lead">
        CommunityShield is a student-built system for citizens, administrators, and responders to
        coordinate synthetic flood reports in Cambodia.
      </p>
      <p className="notice" role="note">
        This is not an official emergency service. Do not use it for real emergencies. Submitting a
        report here does not dispatch help.
      </p>
      <div className="card-grid">
        <article className="card">
          <h2>Citizen</h2>
          <p>Report and track incidents.</p>
          <Link className="card-link" href="/citizen">
            View portal shell
          </Link>
        </article>
        <article className="card">
          <h2>Administrator</h2>
          <p>Review and coordinate reports.</p>
          <Link className="card-link" href="/admin">
            View portal shell
          </Link>
        </article>
        <article className="card">
          <h2>Responder</h2>
          <p>Track assigned response work.</p>
          <Link className="card-link" href="/responder">
            View portal shell
          </Link>
        </article>
      </div>
      <HealthStatus />
    </section>
  );
}

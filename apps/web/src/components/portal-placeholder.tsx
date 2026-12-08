import Link from 'next/link';

interface PortalPlaceholderProps {
  owner: string;
  role: string;
  scope: string;
}

export function PortalPlaceholder({ owner, role, scope }: PortalPlaceholderProps) {
  return (
    <section className="container">
      <p className="eyebrow">Foundation route</p>
      <h1>{role} portal</h1>
      <p className="lead">{scope}</p>
      <p className="notice">
        This route is intentionally a non-interactive shell. Authentication and business workflows
        are not yet implemented. Feature owner: {owner}.
      </p>
      <Link className="card-link" href="/">
        Return home
      </Link>
    </section>
  );
}

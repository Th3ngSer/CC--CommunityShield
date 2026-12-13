import { IncidentsView } from '@/features/admin/components/incidents-view';

interface IncidentsPageProps {
  searchParams: Promise<{ q?: string | string[] }>;
}

export default async function IncidentsPage({ searchParams }: IncidentsPageProps) {
  const { q } = await searchParams;
  const initialSearch = Array.isArray(q) ? (q[0] ?? '') : (q ?? '');

  // key remounts the view when the header search changes the query.
  return <IncidentsView key={initialSearch} initialSearch={initialSearch} />;
}

import { IncidentDetailView } from '@/admin-portal/views/incident-detail-view';

interface IncidentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function IncidentDetailPage({ params }: IncidentDetailPageProps) {
  const { id } = await params;
  return <IncidentDetailView id={id} />;
}

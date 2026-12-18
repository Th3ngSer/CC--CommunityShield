import { ReportDetailView } from '@/citizen-portal/views/report-detail-view';

interface CitizenReportDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submitted?: string | string[] }>;
}

export default async function CitizenReportDetailPage({
  params,
  searchParams,
}: CitizenReportDetailPageProps) {
  const { id } = await params;
  const { submitted } = await searchParams;
  return (
    <ReportDetailView id={id} submitted={typeof submitted === 'string' ? submitted : undefined} />
  );
}

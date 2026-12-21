'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { FloodMap } from '../components/flood-map';
import { LoadError, Loading } from '../components/load-state';
import { PageTitle } from '../components/page-title';
import { Panel } from '../components/panel';
import { ReportPhotos } from '../components/report-photos';
import { StatusBadge } from '../components/status-badge';
import { StatusTimeline } from '../components/status-timeline';
import { useReport } from '../hooks/use-reports';
import { useTranslation } from '../hooks/use-translation';
import { formatDate } from '../lib/format-date';
import { formatCoordinates, formatLocation } from '../lib/format-location';
import { reportTitle, shortId, toMapMarkers, URGENCY_LABEL } from '../lib/report-utils';

interface ReportDetailViewProps {
  id: string;
  /** Set right after the form was sent. */
  submitted?: string;
}

export function ReportDetailView({ id, submitted }: ReportDetailViewProps) {
  const translator = useTranslation();
  const { t, sample } = translator;
  const { data: report, error, loading, reload } = useReport(id);
  const markers = useMemo(
    () => (report ? toMapMarkers([report], translator) : []),
    [report, translator],
  );

  return (
    <>
      <Link
        href="/citizen/my-reports"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('My Reports')}
      </Link>

      {report && (
        <PageTitle title={reportTitle(report, translator)} subtitle={shortId(report.id)} />
      )}

      {report && submitted === 'sent' && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-100 px-3 py-2 text-sm text-emerald-700"
        >
          {t('Your report was sent. You can follow its status here.')}
        </p>
      )}
      {report && submitted === 'photo-failed' && !report.attachments?.length && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-100 px-3 py-2 text-sm text-red-700"
        >
          {t(
            'Your report was sent, but the photo was not uploaded. You can add it again below. You do not need to send the report again.',
          )}
        </p>
      )}

      {loading && <Loading label="Loading the report..." />}
      {error && <LoadError message={error} onRetry={reload} />}

      {report && (
        <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
          <div className="min-w-0 space-y-4">
            <Panel title={t('Report details')} action={<StatusBadge status={report.status} />}>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                {sample(report.description)}
              </p>
              <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
                <div>
                  <dt className="text-slate-600">{t('Location')}</dt>
                  <dd className="break-words text-slate-900">
                    {formatLocation(report, translator)}
                  </dd>
                  {report.locationText && report.latitude !== null && report.longitude !== null && (
                    <dd className="text-slate-600">
                      {formatCoordinates(report.latitude, report.longitude)}
                    </dd>
                  )}
                </div>
                {report.urgency && (
                  <div>
                    <dt className="text-slate-600">{t('How serious is it?')}</dt>
                    <dd className="text-slate-900">{t(URGENCY_LABEL[report.urgency])}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-slate-600">{t('Sent')}</dt>
                  <dd className="text-slate-900">{formatDate(report.createdAt, translator)}</dd>
                </div>
              </dl>
              {markers.length > 0 && (
                <div className="mt-4">
                  <FloodMap label={t('Report location')} markers={markers} heightClass="h-56" />
                </div>
              )}
            </Panel>
            <Panel title={t('Photo')}>
              <ReportPhotos report={report} onUploaded={reload} />
            </Panel>
          </div>
          <Panel title={t('Status')}>
            <StatusTimeline report={report} />
          </Panel>
        </div>
      )}
    </>
  );
}

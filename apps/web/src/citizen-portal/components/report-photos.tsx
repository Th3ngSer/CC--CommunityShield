'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { fetchPhotoUrl, uploadPhoto } from '../api/upload-api';
import { useTranslation } from '../hooks/use-translation';
import type { CitizenReport } from '../types/report.types';
import { ERROR_CLASS } from './form-styles';
import { PhotoPicker } from './photo-picker';

function ReportPhoto({ reportId, attachmentId }: { reportId: string; attachmentId: string }) {
  const { t } = useTranslation();
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPhotoUrl(reportId, attachmentId)
      .then((result) => {
        if (!cancelled) setUrl(result);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [reportId, attachmentId]);

  if (failed)
    return <p className="text-sm text-slate-600">{t('The photo could not be loaded.')}</p>;
  if (!url) return <p className="text-sm text-slate-600">{t('Loading photo...')}</p>;
  return (
    <Image
      src={url}
      alt={t('Photo attached to this report')}
      width={640}
      height={480}
      unoptimized
      onError={() => setFailed(true)}
      className="h-auto max-h-96 w-full rounded-lg object-contain"
    />
  );
}

interface ReportPhotosProps {
  report: CitizenReport;
  onUploaded: () => void;
}

/** Shows the report photo, or lets the citizen add one if there is none yet. */
export function ReportPhotos({ report, onUploaded }: ReportPhotosProps) {
  const translator = useTranslation();
  const [photo, setPhoto] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const attachments = report.attachments ?? [];

  const handleUpload = async () => {
    if (!photo) return;
    setUploading(true);
    setError(null);
    try {
      await uploadPhoto(report.id, photo);
      onUploaded();
    } catch {
      setError('The photo could not be uploaded. Your report is still saved. Try again.');
    } finally {
      setUploading(false);
    }
  };

  if (attachments.length > 0) {
    return attachments.map(({ id }) => (
      <ReportPhoto key={id} reportId={report.id} attachmentId={id} />
    ));
  }

  return (
    <div className="space-y-3">
      <PhotoPicker onChange={setPhoto} disabled={uploading} />
      {error && (
        <p role="alert" className={ERROR_CLASS}>
          {translator.error(error)}
        </p>
      )}
      {photo && (
        <Button onClick={() => void handleUpload()} loading={uploading}>
          {translator.t('Upload photo')}
        </Button>
      )}
    </div>
  );
}

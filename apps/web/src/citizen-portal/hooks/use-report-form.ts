'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { createReport } from '../api/report-api';
import { uploadPhoto } from '../api/upload-api';
import { validateReport } from '../lib/validation';
import type { Coordinates } from '../types/location.types';
import type { ReportFormErrors, ReportFormValues } from '../types/report.types';

const EMPTY_FORM: ReportFormValues = {
  type: 'Flash Flood',
  urgency: 'Moderate',
  description: '',
  district: '',
  landmark: '',
  latitude: '',
  longitude: '',
};

const LOCATION_FIELDS: (keyof ReportFormValues)[] = ['landmark', 'latitude', 'longitude'];

export function useReportForm() {
  const router = useRouter();
  const [values, setValues] = useState(EMPTY_FORM);
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<ReportFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const update = useCallback((changes: Partial<ReportFormValues>) => {
    setValues((current) => ({ ...current, ...changes }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(changes) as (keyof ReportFormValues)[]) {
        delete next[key];
        if (LOCATION_FIELDS.includes(key)) delete next.location;
      }
      return next;
    });
  }, []);

  const setCoordinates = useCallback(
    ({ latitude, longitude }: Coordinates) =>
      update({ latitude: latitude.toFixed(6), longitude: longitude.toFixed(6) }),
    [update],
  );

  /** Checks only the place, before the citizen moves on to the details. */
  const checkLocation = (): boolean => {
    const { landmark, latitude, longitude, location } = validateReport(values).errors ?? {};
    const found = { landmark, latitude, longitude, location };
    setErrors(found);
    return !Object.values(found).some(Boolean);
  };

  const submit = async () => {
    const result = validateReport(values);
    if (result.errors) {
      setErrors(result.errors);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const report = await createReport(result.report, {
        type: values.type,
        urgency: values.urgency,
      });
      // The report is saved from here on. A failed photo must not make the
      // citizen submit it twice, so the details page offers the upload again.
      let outcome = 'sent';
      if (photo) {
        try {
          await uploadPhoto(report.id, photo);
        } catch {
          outcome = 'photo-failed';
        }
      }
      router.push(`/citizen/my-reports/${report.id}?submitted=${outcome}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'The report could not be sent.');
      setSubmitting(false);
    }
  };

  return {
    values,
    errors,
    submitError,
    submitting,
    update,
    setCoordinates,
    setPhoto,
    checkLocation,
    submit,
  };
}

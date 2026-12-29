'use client';

import { CircleCheckBig, LocateFixed } from 'lucide-react';
import { useMemo } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { useLocation } from '../hooks/use-location';
import { useTranslation } from '../hooks/use-translation';
import { KH_DISTRICTS } from '../lib/translations';
import { parseCoordinate } from '../lib/validation';
import type { Coordinates } from '../types/location.types';
import type { ReportFormErrors, ReportFormValues } from '../types/report.types';
import { FloodMap } from './flood-map';
import { ERROR_CLASS, FIELD_CLASS, LABEL_CLASS } from './form-styles';

const DISTRICTS = Object.entries(KH_DISTRICTS);

interface LocationPickerProps {
  values: ReportFormValues;
  errors: ReportFormErrors;
  onChange: (changes: Partial<ReportFormValues>) => void;
  onPick: (coordinates: Coordinates) => void;
}

/** The citizen gives a map point (GPS or a tap), an address, or both. */
export function LocationPicker({ values, errors, onChange, onPick }: LocationPickerProps) {
  const { language, t, error } = useTranslation();
  const { locate, locating, error: gpsError } = useLocation(onPick);

  const markers = useMemo(() => {
    const latitude = parseCoordinate(values.latitude, 90);
    const longitude = parseCoordinate(values.longitude, 180);
    if (latitude === null || longitude === null) return [];
    return [
      { id: 'selected', label: t('Incident Location'), color: '#EF4444', latitude, longitude },
    ];
  }, [values.latitude, values.longitude, t]);

  return (
    <div className="space-y-4">
      <Button
        onClick={locate}
        loading={locating}
        size="lg"
        className="w-full rounded-lg! font-semibold!"
      >
        {!locating && <LocateFixed className="h-5 w-5" aria-hidden="true" />}
        {t(locating ? 'Finding your location...' : 'I am here: use my location')}
      </Button>
      {gpsError && (
        <p role="alert" className={ERROR_CLASS}>
          {error(gpsError)}
        </p>
      )}

      <div>
        <p className={LABEL_CLASS}>{t('Or tap the place on the map')}</p>
        <FloodMap
          label={t('Choose the incident location')}
          markers={markers}
          onPick={onPick}
          heightClass="h-64"
        />
        {markers.length > 0 && (
          <p
            role="status"
            className="mt-2 flex items-center gap-2 text-sm font-semibold text-emerald-700"
          >
            <CircleCheckBig className="h-4 w-4" aria-hidden="true" />
            {t('Place marked')}
            <button
              type="button"
              onClick={() => onChange({ latitude: '', longitude: '' })}
              className="cursor-pointer font-medium text-slate-600 underline hover:text-slate-900"
            >
              {t('Clear point')}
            </button>
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="landmark" className={LABEL_CLASS}>
            {t('Or type the street or landmark')}
          </label>
          <Input
            id="landmark"
            value={values.landmark}
            placeholder={t('For example: near the market')}
            onChange={(event) => onChange({ landmark: event.target.value })}
            error={errors.landmark && error(errors.landmark)}
            className={FIELD_CLASS}
          />
        </div>
        <div>
          <label htmlFor="district" className={LABEL_CLASS}>
            {t('District (optional)')}
          </label>
          <select
            id="district"
            value={values.district}
            onChange={(event) => onChange({ district: event.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
          >
            <option value="">{t('Not in this list')}</option>
            {DISTRICTS.map(([district, khmer]) => (
              <option key={district} value={district}>
                {language === 'KH' ? khmer : district}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errors.location && (
        <p role="alert" className={ERROR_CLASS}>
          {error(errors.location)}
        </p>
      )}
    </div>
  );
}

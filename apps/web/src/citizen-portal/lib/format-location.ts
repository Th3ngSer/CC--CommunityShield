import type { CitizenReport } from '../types/report.types';
import { TRANSLATORS, type Translator } from './translate';

type ReportLocation = Pick<CitizenReport, 'locationText' | 'latitude' | 'longitude'>;

export function formatCoordinates(latitude: number, longitude: number): string {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

export function formatLocation(
  { locationText, latitude, longitude }: ReportLocation,
  { t, place }: Translator = TRANSLATORS.EN,
): string {
  if (locationText) return place(locationText);
  if (latitude !== null && longitude !== null) return formatCoordinates(latitude, longitude);
  return t('Location not provided');
}

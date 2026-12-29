import { NAME_MAX } from '@/auth/lib/validation';
import type { ProfileErrors, ProfileValues } from '../types/profile.types';
import type { NewReport, ReportFormErrors, ReportFormValues } from '../types/report.types';

// Draft limits from docs/api.md. The API repeats every check; these only give
// faster feedback.
export const DESCRIPTION_MIN = 10;
export const DESCRIPTION_MAX = 2000;
export const LOCATION_TEXT_MAX = 255;
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

type ValidationResult =
  { report: NewReport; errors: null } | { report: null; errors: ReportFormErrors };

export function parseCoordinate(value: string, limit: number): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && Math.abs(parsed) <= limit ? parsed : null;
}

export function validateReport(values: ReportFormValues): ValidationResult {
  const errors: ReportFormErrors = {};
  const description = values.description.trim();
  const landmark = values.landmark.trim();
  const locationText = [landmark, values.district].filter(Boolean).join(', ');
  const latitude = parseCoordinate(values.latitude, 90);
  const longitude = parseCoordinate(values.longitude, 180);
  const hasCoordinateInput = Boolean(values.latitude.trim() || values.longitude.trim());

  if (description.length < DESCRIPTION_MIN) {
    errors.description = `Describe the incident in at least ${DESCRIPTION_MIN} characters.`;
  } else if (description.length > DESCRIPTION_MAX) {
    errors.description = `Keep the description under ${DESCRIPTION_MAX} characters.`;
  }
  if (locationText.length > LOCATION_TEXT_MAX) {
    errors.landmark = `Keep the street or landmark under ${LOCATION_TEXT_MAX} characters.`;
  }
  if (hasCoordinateInput) {
    if (latitude === null) errors.latitude = 'Enter a latitude between -90 and 90.';
    if (longitude === null) errors.longitude = 'Enter a longitude between -180 and 180.';
  } else if (!landmark) {
    // A district alone is too large an area to find the incident.
    errors.location = 'Add a street or landmark, use your GPS location, or tap the map.';
  }

  if (Object.keys(errors).length > 0) return { report: null, errors };
  return {
    report: {
      category: 'FLOOD',
      description,
      ...(locationText && { locationText }),
      ...(latitude !== null && longitude !== null && { latitude, longitude }),
    },
    errors: null,
  };
}

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** Returns an error message, or null when the file is a JPEG or PNG of at most 5 MB. */
export async function validatePhoto(file: Blob): Promise<string | null> {
  if (file.size > PHOTO_MAX_BYTES) return 'The photo must be 5 MB or smaller.';
  // Check the content: a renamed file can claim any type.
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const matches = (signature: number[]) => signature.every((byte, index) => bytes[index] === byte);
  return matches(JPEG_SIGNATURE) || matches(PNG_SIGNATURE) ? null : 'Choose a JPEG or PNG photo.';
}

const CONTACT_MAX = 100;

/** Only the name is required. Messages have Khmer versions. */
export function validateProfile(values: ProfileValues): ProfileErrors {
  const errors: ProfileErrors = {};
  const name = values.displayName.trim();
  if (!name) errors.displayName = 'Enter your name.';
  else if (name.length > NAME_MAX) errors.displayName = 'Keep your name under 100 characters.';

  const phone = values.phone.trim();
  const digits = phone.replace(/\D/g, '').length;
  if (phone && (!/^\+?[\d\s-]+$/.test(phone) || digits < 8 || digits > 15)) {
    errors.phone = 'Enter a valid phone number, for example +855 12 345 678.';
  }
  if (values.emergencyContact.trim().length > CONTACT_MAX) {
    errors.emergencyContact = 'Keep the emergency contact under 100 characters.';
  }
  return errors;
}

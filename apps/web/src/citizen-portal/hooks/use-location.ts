'use client';

import { useState } from 'react';

import type { Coordinates } from '../types/location.types';

const MANUAL_HINT = 'Type an address or tap the map instead.';

function locationError(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) return `Location access is blocked. ${MANUAL_HINT}`;
  if (error.code === error.TIMEOUT) return `Finding your location took too long. ${MANUAL_HINT}`;
  return `Your location is not available. ${MANUAL_HINT}`;
}

export function useLocation(onLocated: (coordinates: Coordinates) => void) {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = () => {
    if (!('geolocation' in navigator)) {
      setError(`This browser cannot share your location. ${MANUAL_HINT}`);
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        onLocated({ latitude: coords.latitude, longitude: coords.longitude });
      },
      (err) => {
        setLocating(false);
        setError(locationError(err));
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  };

  return { locate, locating, error };
}

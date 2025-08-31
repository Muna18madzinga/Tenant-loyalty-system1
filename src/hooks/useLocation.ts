import { useState, useEffect, useCallback } from 'react';
import { locationService, type LocationData, type GeolocationError } from '../services/locationService';

interface UseLocationReturn {
  location: LocationData | null;
  loading: boolean;
  error: GeolocationError | null;
  requestLocation: () => Promise<void>;
  clearError: () => void;
  isSupported: boolean;
  refetch: () => Promise<void>;
}

/**
 * Custom hook for managing user location
 */
export const useLocation = (autoFetch = false): UseLocationReturn => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<GeolocationError | null>(null);
  const [isSupported] = useState<boolean>(locationService.isGeolocationSupported());

  const requestLocation = useCallback(async () => {
    if (!isSupported) {
      setError({
        code: 0,
        message: 'Geolocation is not supported by this browser.'
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const locationData = await locationService.getLocationWithCache();
      setLocation(locationData);
    } catch (err) {
      setError(err as GeolocationError);
    } finally {
      setLoading(false);
    }
  }, [isSupported]);

  const refetch = useCallback(async () => {
    if (!isSupported) return;
    
    setLoading(true);
    setError(null);

    try {
      // Force fresh location (bypass cache)
      const locationData = await locationService.getCompleteLocationData();
      locationService.cacheLocation(locationData);
      setLocation(locationData);
    } catch (err) {
      setError(err as GeolocationError);
    } finally {
      setLoading(false);
    }
  }, [isSupported]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    if (autoFetch && isSupported) {
      requestLocation();
    }
  }, [autoFetch, isSupported, requestLocation]);

  return {
    location,
    loading,
    error,
    requestLocation,
    clearError,
    isSupported,
    refetch
  };
};

export default useLocation;
import { useState } from 'react';
import { MapPinIcon, ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { useLocation } from '../../hooks/useLocation';
import type { LocationData } from '../../services/locationService';

interface LocationPickerProps {
  onLocationSelect: (location: LocationData) => void;
  initialLocation?: LocationData | null;
  className?: string;
  showAddress?: boolean;
  required?: boolean;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  onLocationSelect,
  initialLocation = null,
  className = '',
  showAddress = true,
  required = false
}) => {
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(initialLocation);
  const { location, loading, error, requestLocation, clearError, isSupported } = useLocation();

  const handleLocationRequest = async () => {
    clearError();
    await requestLocation();
  };

  const handleLocationSelect = (locationData: LocationData) => {
    setSelectedLocation(locationData);
    onLocationSelect(locationData);
  };

  const handleUseCurrentLocation = () => {
    if (location) {
      handleLocationSelect(location);
    }
  };

  const formatAddress = (locationData: LocationData) => {
    const parts = [
      locationData.city,
      locationData.state,
      locationData.country
    ].filter(Boolean);
    
    return parts.length > 0 ? parts.join(', ') : locationData.address || 'Address unavailable';
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Location {required && <span className="text-red-500">*</span>}
        </label>
        {isSupported && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLocationRequest}
            disabled={loading}
            className="flex items-center space-x-2"
          >
            {loading ? (
              <ArrowPathIcon className="h-4 w-4 animate-spin" />
            ) : (
              <MapPinIcon className="h-4 w-4" />
            )}
            <span>{loading ? 'Getting location...' : 'Get current location'}</span>
          </Button>
        )}
      </div>

      {!isSupported && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-3">
            <div className="flex items-center space-x-2 text-amber-800">
              <ExclamationTriangleIcon className="h-5 w-5" />
              <p className="text-sm">
                Location services are not supported by your browser. Please enter your address manually.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-3">
            <div className="flex items-center space-x-2 text-red-800">
              <ExclamationTriangleIcon className="h-5 w-5" />
              <div>
                <p className="text-sm font-medium">Location Error</p>
                <p className="text-sm">{error.message}</p>
                {error.code === 1 && (
                  <p className="text-xs mt-1">
                    Please allow location access in your browser settings and try again.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {location && !selectedLocation && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <MapPinIcon className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-800">Current Location Found</p>
                  {showAddress && location.address && (
                    <p className="text-sm text-green-700 mt-1">
                      {formatAddress(location)}
                    </p>
                  )}
                  <p className="text-xs text-green-600 mt-1">
                    Coordinates: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={handleUseCurrentLocation}
                className="bg-green-600 hover:bg-green-700"
              >
                Use this location
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedLocation && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <MapPinIcon className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-800">Selected Location</p>
                {showAddress && (
                  <p className="text-sm text-blue-700 mt-1">
                    {formatAddress(selectedLocation)}
                  </p>
                )}
                <p className="text-xs text-blue-600 mt-1">
                  Coordinates: {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedLocation(null);
                  onLocationSelect({} as LocationData); // Clear selection
                }}
                className="text-blue-600 border-blue-300 hover:bg-blue-100"
              >
                Change
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manual Address Input */}
      <div className="border-t pt-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Or enter address manually
        </label>
        <div className="grid grid-cols-1 gap-3">
          <input
            type="text"
            placeholder="Street address"
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            onChange={(e) => {
              if (e.target.value) {
                // Create a manual location entry
                handleLocationSelect({
                  latitude: 0,
                  longitude: 0,
                  address: e.target.value
                });
              }
            }}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="City"
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
            <input
              type="text"
              placeholder="State"
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="ZIP Code"
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
            <input
              type="text"
              placeholder="Country"
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;
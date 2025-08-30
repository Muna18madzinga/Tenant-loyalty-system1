import { MapPinIcon } from '@heroicons/react/24/outline';
import { Card, CardContent } from '../ui/Card';
import type { LocationData } from '../../services/locationService';

interface LocationDisplayProps {
  location: LocationData | null | undefined;
  showCoordinates?: boolean;
  className?: string;
}

export const LocationDisplay: React.FC<LocationDisplayProps> = ({
  location,
  showCoordinates = false,
  className = ''
}) => {
  if (!location || (location.latitude === 0 && location.longitude === 0 && !location.address)) {
    return (
      <Card className={`border-gray-200 ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3 text-gray-500">
            <MapPinIcon className="h-5 w-5" />
            <div>
              <p className="text-sm font-medium">No location set</p>
              <p className="text-xs">Location not provided</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatAddress = (locationData: LocationData) => {
    if (locationData.address) {
      return locationData.address;
    }
    
    const parts = [
      locationData.city,
      locationData.state,
      locationData.country
    ].filter(Boolean);
    
    return parts.length > 0 ? parts.join(', ') : 'Address unavailable';
  };

  const hasValidCoordinates = location.latitude !== 0 || location.longitude !== 0;

  return (
    <Card className={`border-blue-200 bg-blue-50 ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <MapPinIcon className="h-5 w-5 text-blue-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-800">Location</p>
            <p className="text-sm text-blue-700 mt-1">
              {formatAddress(location)}
            </p>
            {showCoordinates && hasValidCoordinates && (
              <p className="text-xs text-blue-600 mt-1">
                Coordinates: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
              </p>
            )}
            {location.zipCode && (
              <p className="text-xs text-blue-600 mt-1">
                ZIP: {location.zipCode}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LocationDisplay;
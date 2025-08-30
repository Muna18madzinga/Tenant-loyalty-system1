export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
}

export interface GeolocationError {
  code: number;
  message: string;
}

/**
 * Location service for getting user's current location and address information
 */
export class LocationService {
  private static instance: LocationService;

  static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  /**
   * Get user's current GPS coordinates
   */
  async getCurrentPosition(): Promise<LocationData> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject({
          code: 0,
          message: 'Geolocation is not supported by this browser.'
        });
        return;
      }

      const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          const errorMessages = {
            1: 'Permission denied by user.',
            2: 'Position unavailable.',
            3: 'Request timeout.'
          };
          
          reject({
            code: error.code,
            message: errorMessages[error.code as keyof typeof errorMessages] || 'Unknown error occurred.'
          });
        },
        options
      );
    });
  }

  /**
   * Get address information from coordinates using reverse geocoding
   */
  async getAddressFromCoordinates(lat: number, lng: number): Promise<Partial<LocationData>> {
    try {
      // Using a free geocoding service (Nominatim by OpenStreetMap)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'Stamp-Loyalty-App'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Geocoding request failed');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const address = data.address || {};
      
      return {
        latitude: lat,
        longitude: lng,
        address: data.display_name || '',
        city: address.city || address.town || address.village || '',
        state: address.state || address.region || '',
        country: address.country || '',
        zipCode: address.postcode || ''
      };
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      return {
        latitude: lat,
        longitude: lng,
        address: 'Address lookup failed'
      };
    }
  }

  /**
   * Get complete location data (coordinates + address)
   */
  async getCompleteLocationData(): Promise<LocationData> {
    try {
      const position = await this.getCurrentPosition();
      const addressData = await this.getAddressFromCoordinates(
        position.latitude, 
        position.longitude
      );

      return {
        ...position,
        ...addressData
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Calculate distance between two points in kilometers
   */
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in km
    
    return Math.round(distance * 100) / 100; // Round to 2 decimal places
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  /**
   * Check if browser supports geolocation
   */
  isGeolocationSupported(): boolean {
    return 'geolocation' in navigator;
  }

  /**
   * Request permission for location access
   */
  async requestLocationPermission(): Promise<boolean> {
    if (!this.isGeolocationSupported()) {
      return false;
    }

    try {
      // Try to get position to trigger permission request
      await this.getCurrentPosition();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get cached location from localStorage
   */
  getCachedLocation(): LocationData | null {
    try {
      const cached = localStorage.getItem('user_location');
      if (cached) {
        const data = JSON.parse(cached);
        // Check if cache is less than 1 hour old
        const maxAge = 60 * 60 * 1000; // 1 hour
        if (Date.now() - data.timestamp < maxAge) {
          return data.location;
        }
      }
    } catch (error) {
      console.error('Failed to get cached location:', error);
    }
    return null;
  }

  /**
   * Cache location data
   */
  cacheLocation(location: LocationData): void {
    try {
      const cacheData = {
        location,
        timestamp: Date.now()
      };
      localStorage.setItem('user_location', JSON.stringify(cacheData));
    } catch (error) {
      console.error('Failed to cache location:', error);
    }
  }

  /**
   * Get location with caching
   */
  async getLocationWithCache(): Promise<LocationData> {
    // Try cached location first
    const cached = this.getCachedLocation();
    if (cached) {
      return cached;
    }

    // Get fresh location
    const location = await this.getCompleteLocationData();
    this.cacheLocation(location);
    return location;
  }
}

// Export singleton instance
export const locationService = LocationService.getInstance();
export default locationService;
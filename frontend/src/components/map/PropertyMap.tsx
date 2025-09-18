import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '../../contexts/AuthContext';
import { propertyService } from '../../services/propertyService';
import type { Property, PropertyFilters } from '../../types/property';
import { PropertyCard } from './PropertyCard';
import { PropertyFilters as PropertyFiltersComponent } from './PropertyFilters';
import { AddPropertyButton } from './AddPropertyButton';

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const createCustomMarker = (color: string, isSelected: boolean = false) => {
  const size = isSelected ? 40 : 30;
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50% 50% 50% 0;
        border: 3px solid white;
        transform: rotate(-45deg);
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          transform: rotate(45deg);
          color: white;
          font-weight: bold;
          font-size: ${size * 0.4}px;
        ">
          🏠
        </div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size]
  });
};

// Marker colors based on property status
const getMarkerColor = (property: Property) => {
  switch (property.status) {
    case 'available':
      return '#10B981'; // Green
    case 'pending':
      return '#F59E0B'; // Yellow
    case 'rented':
      return '#EF4444'; // Red
    case 'maintenance':
      return '#6B7280'; // Gray
    default:
      return '#3B82F6'; // Blue
  }
};

interface PropertyMapProps {
  className?: string;
}

export const PropertyMap: React.FC<PropertyMapProps> = ({ className }) => {
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [filters, setFilters] = useState<PropertyFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  // Default center (Harare, Zimbabwe)
  const defaultCenter: [number, number] = [-17.8292, 31.0522];
  const defaultZoom = 12;

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [properties, filters]);

  const loadProperties = async () => {
    try {
      setLoading(true);
      setError(null);
      const propertiesData = await propertyService.getProperties();
      setProperties(propertiesData);
    } catch (err) {
      console.error('Error loading properties:', err);
      setError('Failed to load properties. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...properties];

    // Apply filters
    if (filters.minRent !== undefined) {
      filtered = filtered.filter(p => p.rent >= filters.minRent!);
    }
    if (filters.maxRent !== undefined) {
      filtered = filtered.filter(p => p.rent <= filters.maxRent!);
    }
    if (filters.propertyType && filters.propertyType.length > 0) {
      filtered = filtered.filter(p => filters.propertyType!.includes(p.type));
    }
    if (filters.minBedrooms !== undefined) {
      filtered = filtered.filter(p => p.features.bedrooms >= filters.minBedrooms!);
    }
    if (filters.maxBedrooms !== undefined) {
      filtered = filtered.filter(p => p.features.bedrooms <= filters.maxBedrooms!);
    }
    if (filters.minBathrooms !== undefined) {
      filtered = filtered.filter(p => p.features.bathrooms >= filters.minBathrooms!);
    }
    if (filters.petFriendly !== undefined) {
      filtered = filtered.filter(p => p.features.petFriendly === filters.petFriendly);
    }
    if (filters.furnished !== undefined) {
      filtered = filtered.filter(p => p.features.furnished === filters.furnished);
    }
    if (filters.parking !== undefined) {
      filtered = filtered.filter(p => p.features.parking === filters.parking);
    }
    if (filters.location) {
      const searchTerm = filters.location.toLowerCase();
      filtered = filtered.filter(p =>
        p.location.address.toLowerCase().includes(searchTerm) ||
        p.location.city.toLowerCase().includes(searchTerm) ||
        p.location.state.toLowerCase().includes(searchTerm) ||
        p.title.toLowerCase().includes(searchTerm)
      );
    }

    setFilteredProperties(filtered);
  };

  const handleMarkerClick = (property: Property) => {
    setSelectedProperty(property);
  };

  const handleClosePropertyCard = () => {
    setSelectedProperty(null);
  };

  const handleFiltersChange = (newFilters: PropertyFilters) => {
    setFilters(newFilters);
  };

  const isLandlord = user?.role === 'landlord';

  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* Map Controls */}
      <div className="absolute top-4 left-4 right-4 z-[1000] flex justify-between items-start">
        <div className="flex flex-col gap-2">
          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-white shadow-lg rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 border"
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          {/* Results Count */}
          <div className="bg-white shadow-lg rounded-lg px-4 py-2 text-sm font-medium text-gray-700 border">
            {loading ? 'Loading...' : `${filteredProperties.length} properties found`}
          </div>
        </div>

        {/* Add Property Button (Landlords only) */}
        {isLandlord && <AddPropertyButton onPropertyAdded={loadProperties} />}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="absolute top-20 left-4 z-[1000] w-80">
          <PropertyFiltersComponent
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClose={() => setShowFilters(false)}
          />
        </div>
      )}

      {/* Property Details Card */}
      {selectedProperty && (
        <div className="absolute top-4 right-4 z-[1000] w-96">
          <PropertyCard
            property={selectedProperty}
            onClose={handleClosePropertyCard}
            onEdit={isLandlord && selectedProperty.ownerId === user?.id ? loadProperties : undefined}
            onDelete={isLandlord && selectedProperty.ownerId === user?.id ? loadProperties : undefined}
          />
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-[1000] bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg">
          <div className="flex items-center">
            <span className="text-sm">{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-4 text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Map */}
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        className="w-full h-full z-0"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Property Markers */}
        {filteredProperties.map((property) => (
          <Marker
            key={property.id}
            position={[property.location.latitude, property.location.longitude]}
            icon={createCustomMarker(
              getMarkerColor(property),
              selectedProperty?.id === property.id
            )}
            eventHandlers={{
              click: () => handleMarkerClick(property)
            }}
          >
            <Popup>
              <div className="min-w-[200px]">
                <h3 className="font-semibold text-lg mb-2">{property.title}</h3>
                <div className="space-y-1 text-sm">
                  <p><strong>Price:</strong> {property.currency} {property.rent.toLocaleString()}/month</p>
                  <p><strong>Type:</strong> {property.type}</p>
                  <p><strong>Bedrooms:</strong> {property.features.bedrooms}</p>
                  <p><strong>Bathrooms:</strong> {property.features.bathrooms}</p>
                  <p><strong>Location:</strong> {property.location.address}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      property.status === 'available' ? 'bg-green-100 text-green-800' :
                      property.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      property.status === 'rented' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {property.status}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkerClick(property);
                      }}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-white shadow-lg rounded-lg p-4 border">
        <h4 className="font-semibold text-sm mb-2">Property Status</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>Pending</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Rented</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-500"></div>
            <span>Maintenance</span>
          </div>
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { propertyService } from '../services/propertyService';
import PropertyListingContainer from '../components/property/PropertyListingContainer';

// Local type definitions
type PropertyType = 'apartment' | 'house' | 'studio' | 'condo' | 'townhouse' | 'room';
type LeaseType = 'monthly' | 'yearly' | 'daily' | 'weekly';

interface PropertyLocation {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  neighborhood?: string;
}

interface PropertyFeatures {
  bedrooms: number;
  bathrooms: number;
  squareFootage?: number;
  furnished?: boolean;
  parking?: boolean;
  petFriendly?: boolean;
  garden?: boolean;
  balcony?: boolean;
  airConditioning?: boolean;
  heating?: boolean;
  internet?: boolean;
  laundry?: boolean;
  gym?: boolean;
  pool?: boolean;
  security?: boolean;
}

interface PropertyListing {
  id: string;
  title: string;
  description: string;
  type: PropertyType;
  status: string;
  location: PropertyLocation;
  rentAmount: number;
  currency: string;
  leaseType: LeaseType;
  deposit: number;
  utilitiesIncluded?: boolean;
  utilitiesCost?: number;
  features: PropertyFeatures;
  images: Array<{
    id: string;
    url: string;
    caption?: string;
    isPrimary: boolean;
    uploadedAt: string;
  }>;
  virtualTourUrl?: string;
  ownerId: string;
  ownerName: string;
  contact: {
    name: string;
    email: string;
    phone?: string;
    whatsapp?: string;
    preferredContactMethod: 'email' | 'phone' | 'whatsapp';
    availableHours?: string;
  };
  availableFrom: string;
  availableTo?: string;
  createdAt: string;
  updatedAt: string;
  lastVerified?: string;
  views: number;
  inquiries: number;
  bookings: number;
  rating?: number;
  isVerified: boolean;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verificationDate?: string;
  tags?: string[];
  nearbyAmenities?: string[];
  transportLinks?: string[];
}

interface PropertySearchFilters {
  location?: {
    latitude: number;
    longitude: number;
    radius: number;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  propertyTypes?: PropertyType[];
  bedrooms?: {
    min: number;
    max?: number;
  };
  bathrooms?: {
    min: number;
    max?: number;
  };
  features?: Partial<PropertyFeatures>;
  verified?: boolean;
  tags?: string[];
  availableFrom?: string;
}
import {
  Search,
  Filter,
  MapPin,
  Plus,
  Home,
  DollarSign,
  Users,
  Bath,
  Car,
  Wifi,
  Shield,
  Star,
  Eye,
  Heart,
  Phone,
  Mail,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';

// Fix for default markers in react-leaflet
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = new Icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Create custom property icons
const createPropertyIcon = (type: PropertyType, isVerified: boolean, isSelected: boolean = false) => {
  const colors = {
    apartment: '#3B82F6',
    house: '#8B5CF6',
    studio: '#F59E0B',
    room: '#EF4444',
    commercial: '#6B7280',
    office: '#14B8A6',
    warehouse: '#F97316',
    shared: '#EC4899',
    condo: '#10B981'
  };

  const color = colors[type] || '#6B7280';
  const size = isSelected ? 35 : 30;

  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg width="${size}" height="${size + 10}" viewBox="0 0 ${size} ${size + 10}" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M${size/2} 0C${size*0.22} 0 0 ${size*0.22} 0 ${size/2}c0 ${size*0.28} ${size/2} ${size*0.83} ${size/2} ${size*0.83}s${size/2}-${size*0.55} ${size/2}-${size*0.83}C${size} ${size*0.22} ${size*0.78} 0 ${size/2} 0z" fill="${color}"/>
        <circle cx="${size/2}" cy="${size/2}" r="${size*0.27}" fill="white"/>
        <text x="${size/2}" y="${size*0.6}" text-anchor="middle" fill="${color}" font-size="${size*0.4}" font-weight="bold">
          ${type.charAt(0).toUpperCase()}
        </text>
        ${isVerified ? `<circle cx="${size*0.73}" cy="${size*0.27}" r="${size*0.13}" fill="#10B981"/>
        <path d="M${size*0.67} ${size*0.27} L${size*0.71} ${size*0.31} L${size*0.79} ${size*0.23}" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      </svg>
    `)}`,
    iconSize: [size, size + 10],
    iconAnchor: [size/2, size + 10],
    popupAnchor: [0, -(size + 10)]
  });
};

const PropertiesPage: React.FC = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<PropertyListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState<PropertyListing | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  // Filter states
  const [filters, setFilters] = useState<PropertySearchFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000]);
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>([]);
  const [bedrooms, setBedrooms] = useState<number>(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  useEffect(() => {
    loadProperties();
    getCurrentLocation();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [properties, filters, searchTerm, priceRange, selectedTypes, bedrooms, verifiedOnly]);

  const loadProperties = async () => {
    try {
      setLoading(true);
      const result = await propertyService.searchProperties({});
      setProperties(result.properties);
    } catch (error) {
      console.error('Error loading properties:', error);
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.log('Location access denied:', error);
          // Default to Harare if location access denied
          setUserLocation([-17.8252, 31.0335]);
        }
      );
    } else {
      setUserLocation([-17.8252, 31.0335]);
    }
  };

  const applyFilters = () => {
    let filtered = [...properties];

    // Text search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(property =>
        property.title.toLowerCase().includes(term) ||
        property.description.toLowerCase().includes(term) ||
        property.location.address.toLowerCase().includes(term) ||
        property.location.city.toLowerCase().includes(term) ||
        property.location.neighborhood?.toLowerCase().includes(term) ||
        property.tags?.some(tag => tag.toLowerCase().includes(term)) ||
        property.nearbyAmenities?.some(amenity => amenity.toLowerCase().includes(term))
      );
    }

    // Price range
    filtered = filtered.filter(property =>
      property.rentAmount >= priceRange[0] && property.rentAmount <= priceRange[1]
    );

    // Property types
    if (selectedTypes.length > 0) {
      filtered = filtered.filter(property =>
        selectedTypes.includes(property.type)
      );
    }

    // Bedrooms
    if (bedrooms > 0) {
      filtered = filtered.filter(property =>
        property.features.bedrooms >= bedrooms
      );
    }

    // Verified only
    if (verifiedOnly) {
      filtered = filtered.filter(property => property.isVerified);
    }

    setFilteredProperties(filtered);
  };

  const handlePropertyClick = async (property: PropertyListing) => {
    setSelectedProperty(property);
    // Award points for viewing property
    if (user) {
      await propertyService.viewProperty(property.id, user.email || 'anonymous');
    }
  };

  const handleContactOwner = async (property: PropertyListing) => {
    if (!user) {
      toast.error('Please log in to contact property owners');
      return;
    }

    try {
      await propertyService.createInquiry({
        propertyId: property.id,
        tenantId: user.email || 'anonymous',
        tenantName: user.full_name || 'Anonymous User',
        tenantEmail: user.email || '',
        message: `Hi, I'm interested in your property: ${property.title}`
      });

      // Open contact method
      const message = `Hi, I'm interested in your property: ${property.title}`;
      if (property.contact.preferredContactMethod === 'whatsapp' && property.contact.whatsapp) {
        window.open(`https://wa.me/${property.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
      } else if (property.contact.preferredContactMethod === 'phone' && property.contact.phone) {
        window.open(`tel:${property.contact.phone}`, '_blank');
      } else {
        window.open(`mailto:${property.contact.email}?subject=Property Inquiry&body=${encodeURIComponent(message)}`, '_blank');
      }

      toast.success('Inquiry sent! You earned 15 points!');
    } catch (error) {
      console.error('Error sending inquiry:', error);
      toast.error('Failed to send inquiry');
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const PropertyCard = ({ property }: { property: PropertyListing }) => (
    <div className="w-80 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Property Image */}
      <div className="h-48 bg-gray-200 relative">
        {property.images && property.images.length > 0 ? (
          <img
            src={property.images[0].url}
            alt={property.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Home className="h-16 w-16 text-gray-400" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col space-y-2">
          {property.isVerified && (
            <div className="bg-green-600 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
              <Shield className="h-3 w-3" />
              <span>Verified</span>
            </div>
          )}
          <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium capitalize">
            {property.type}
          </div>
        </div>

        {/* Rating */}
        {property.rating && (
          <div className="absolute top-3 right-3 bg-black bg-opacity-60 text-white px-2 py-1 rounded text-xs flex items-center space-x-1">
            <Star className="h-3 w-3 fill-current text-yellow-400" />
            <span>{property.rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Property Details */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
          {property.title}
        </h3>

        <p className="text-sm text-gray-600 mb-3 flex items-center">
          <MapPin className="h-4 w-4 mr-1" />
          {property.location.address}, {property.location.city}
        </p>

        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-1">
            <DollarSign className="h-5 w-5 text-green-600" />
            <span className="font-bold text-xl text-gray-900">
              {formatCurrency(property.rentAmount, property.currency)}
            </span>
            <span className="text-sm text-gray-500">/{property.leaseType}</span>
          </div>
        </div>

        {/* Property Features */}
        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
          {property.features.bedrooms > 0 && (
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>{property.features.bedrooms} bed</span>
            </div>
          )}
          <div className="flex items-center space-x-1">
            <Bath className="h-4 w-4" />
            <span>{property.features.bathrooms} bath</span>
          </div>
          {property.features.parking && (
            <Car className="h-4 w-4 text-blue-500" title="Parking Available" />
          )}
          {property.features.internet && (
            <Wifi className="h-4 w-4 text-green-500" title="Internet Included" />
          )}
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap gap-1 mb-3">
          {property.features.furnished && (
            <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
              Furnished
            </span>
          )}
          {property.utilitiesIncluded && (
            <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
              Utilities Included
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
          <div className="flex items-center space-x-1">
            <Eye className="h-3 w-3" />
            <span>{property.views} views</span>
          </div>
          <div className="flex items-center space-x-1">
            <Heart className="h-3 w-3" />
            <span>{property.inquiries} inquiries</span>
          </div>
        </div>

        {/* Contact Info */}
        <div className="text-xs text-gray-600 mb-4">
          <p className="font-medium">{property.contact.name}</p>
          <div className="flex items-center space-x-1 mt-1">
            {property.contact.preferredContactMethod === 'phone' && (
              <Phone className="h-3 w-3" />
            )}
            {property.contact.preferredContactMethod === 'email' && (
              <Mail className="h-3 w-3" />
            )}
            <span className="capitalize">{property.contact.preferredContactMethod}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-2">
          <button
            onClick={() => handlePropertyClick(property)}
            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            View Details
          </button>
          <button
            onClick={() => handleContactOwner(property)}
            className="flex-1 bg-green-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Contact Owner
          </button>
        </div>
      </div>
    </div>
  );

  const PropertyTypeSelector = () => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Property Type
      </label>
      <div className="grid grid-cols-2 gap-2">
        {['apartment', 'house', 'studio', 'room', 'commercial', 'office'].map((type) => (
          <label key={type} className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={selectedTypes.includes(type as PropertyType)}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedTypes([...selectedTypes, type as PropertyType]);
                } else {
                  setSelectedTypes(selectedTypes.filter(t => t !== type));
                }
              }}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm capitalize">{type}</span>
          </label>
        ))}
      </div>
    </div>
  );

  if (showAddProperty && user?.role === 'landlord') {
    return (
      <PropertyListingContainer
        onComplete={(property) => {
          setShowAddProperty(false);
          loadProperties();
          toast.success('Property listed successfully!');
        }}
        onCancel={() => setShowAddProperty(false)}
      />
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {user?.role === 'tenant' ? 'Find Properties' : 'Manage Properties'}
            </h1>
            <p className="text-gray-600">
              {user?.role === 'tenant'
                ? 'Discover available properties and browse rental options.'
                : 'Manage your property listings and tenant applications.'
              }
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  viewMode === 'map'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Map View
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                List View
              </button>
            </div>

            {user?.role === 'landlord' && (
              <button
                onClick={() => setShowAddProperty(true)}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>List Property</span>
              </button>
            )}
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="mt-4 flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search properties, locations, amenities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center space-x-2 px-4 py-2 border rounded-lg transition-colors ${
              showFilters
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
            {(selectedTypes.length > 0 || verifiedOnly || bedrooms > 0) && (
              <span className="bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {selectedTypes.length + (verifiedOnly ? 1 : 0) + (bedrooms > 0 ? 1 : 0)}
              </span>
            )}
          </button>

          <div className="text-sm text-gray-600">
            {loading ? 'Loading...' : `${filteredProperties.length} properties`}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Range (USD)
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([+e.target.value, priceRange[1]])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], +e.target.value])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>

              {/* Bedrooms */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Min Bedrooms
                </label>
                <select
                  value={bedrooms}
                  onChange={(e) => setBedrooms(+e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value={0}>Any</option>
                  <option value={1}>1+</option>
                  <option value={2}>2+</option>
                  <option value={3}>3+</option>
                  <option value={4}>4+</option>
                </select>
              </div>

              {/* Property Types */}
              <PropertyTypeSelector />

              {/* Other Filters */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Other Filters
                </label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={verifiedOnly}
                      onChange={(e) => setVerifiedOnly(e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="text-sm">Verified only</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1">
        {viewMode === 'map' && userLocation ? (
          <div className="relative h-full">
            <MapContainer
              center={userLocation}
              zoom={12}
              className="h-full w-full"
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
                  icon={createPropertyIcon(
                    property.type,
                    property.isVerified,
                    selectedProperty?.id === property.id
                  )}
                  eventHandlers={{
                    click: () => handlePropertyClick(property),
                  }}
                >
                  <Popup maxWidth={350} closeButton={true}>
                    <PropertyCard property={property} />
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            {/* Selected Property Details */}
            {selectedProperty && (
              <div className="absolute top-4 right-4 z-[1000] max-w-sm">
                <div className="bg-white rounded-lg shadow-lg p-4 border">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">{selectedProperty.title}</h3>
                    <button
                      onClick={() => setSelectedProperty(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-sm text-gray-600 mb-2">
                    {selectedProperty.location.address}, {selectedProperty.location.city}
                  </p>

                  <p className="font-bold text-lg text-gray-900 mb-3">
                    {formatCurrency(selectedProperty.rentAmount, selectedProperty.currency)}
                    <span className="text-sm font-normal text-gray-500">/{selectedProperty.leaseType}</span>
                  </p>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleContactOwner(selectedProperty)}
                      className="flex-1 bg-blue-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Contact Owner
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* List View */
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-2 border-blue-600 border-t-transparent"></div>
              </div>
            ) : filteredProperties.length === 0 ? (
              <div className="text-center py-16">
                <Home className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No properties found</h3>
                <p className="text-gray-600">Try adjusting your filters or search terms.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertiesPage;
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { MapPin, Upload, DollarSign, Home, Calendar, Phone, Mail, Check, X } from 'lucide-react';
import { propertyService } from '../../services/propertyService';
import toast from 'react-hot-toast';

// Local type definitions
type PropertyType = 'apartment' | 'house' | 'studio' | 'condo' | 'townhouse' | 'room';
type LeaseType = 'monthly' | 'yearly' | 'daily' | 'weekly';

interface PropertyContact {
  name: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  preferredContactMethod: 'email' | 'phone' | 'whatsapp';
  availableHours?: string;
}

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

interface PropertyImages {
  id: string;
  url: string;
  caption?: string;
  isPrimary: boolean;
  uploadedAt: string;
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
  images: PropertyImages[];
  virtualTourUrl?: string;
  ownerId: string;
  ownerName: string;
  contact: PropertyContact;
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

interface PropertyFormData {
  title: string;
  description: string;
  type: PropertyType;

  // Location
  address: string;
  city: string;
  country: string;
  postalCode?: string;
  neighborhood?: string;

  // Pricing
  rentAmount: number;
  currency: string;
  leaseType: LeaseType;
  deposit?: number;
  utilitiesIncluded: boolean;
  utilitiesCost?: number;

  // Features
  bedrooms: number;
  bathrooms: number;
  squareFootage?: number;
  furnished: boolean;
  parking: boolean;
  petFriendly: boolean;
  garden: boolean;
  balcony: boolean;
  airConditioning: boolean;
  heating: boolean;
  internet: boolean;
  laundry: boolean;
  gym: boolean;
  pool: boolean;
  security: boolean;

  // Contact
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  contactWhatsapp?: string;
  preferredContactMethod: 'email' | 'phone' | 'whatsapp';
  availableHours?: string;

  // Dates
  availableFrom: string;
  availableTo?: string;

  // Additional
  tags?: string;
  nearbyAmenities?: string;
  transportLinks?: string;
}

interface PropertyListingFormProps {
  onSubmit?: (property: PropertyListing) => void;
  onCancel?: () => void;
  initialData?: Partial<PropertyListing>;
  isEditing?: boolean;
}

const PropertyListingForm: React.FC<PropertyListingFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  isEditing = false
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [mapLocation, setMapLocation] = useState<{ lat: number; lng: number } | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<PropertyFormData>({
    defaultValues: {
      currency: 'USD',
      country: 'Zimbabwe',
      leaseType: 'monthly',
      utilitiesIncluded: false,
      furnished: false,
      parking: false,
      petFriendly: false,
      garden: false,
      balcony: false,
      airConditioning: false,
      heating: false,
      internet: false,
      laundry: false,
      gym: false,
      pool: false,
      security: false,
      preferredContactMethod: 'email',
      availableFrom: new Date().toISOString().split('T')[0],
      ...initialData,
    }
  });

  const propertyTypes: { value: PropertyType; label: string; icon: string }[] = [
    { value: 'apartment', label: 'Apartment', icon: '🏢' },
    { value: 'house', label: 'House', icon: '🏠' },
    { value: 'studio', label: 'Studio', icon: '🏘️' },
    { value: 'room', label: 'Room', icon: '🚪' },
    { value: 'shared', label: 'Shared Space', icon: '🤝' },
    { value: 'commercial', label: 'Commercial', icon: '🏢' },
    { value: 'office', label: 'Office', icon: '💼' },
    { value: 'warehouse', label: 'Warehouse', icon: '🏭' },
  ];

  const leaseTypes: { value: LeaseType; label: string }[] = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' },
    { value: 'short-term', label: 'Short-term' },
    { value: 'long-term', label: 'Long-term' },
    { value: 'flexible', label: 'Flexible' },
  ];

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setMapLocation({ lat: latitude, lng: longitude });
          toast.success('Location detected successfully!');
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Could not detect your location. Please enter address manually.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by this browser.');
    }
  };

  const onFormSubmit = async (data: PropertyFormData) => {
    // Instead of creating the property directly, prepare the data for payment
    const propertyData = {
      title: data.title,
      description: data.description,
      type: data.type,
      status: 'available' as const,
      location: {
        latitude: mapLocation?.lat || -17.8252, // Default to Harare if no location
        longitude: mapLocation?.lng || 31.0335,
        address: data.address,
        city: data.city,
        country: data.country,
        postalCode: data.postalCode,
        neighborhood: data.neighborhood,
      },
      rentAmount: data.rentAmount,
      currency: data.currency,
      leaseType: data.leaseType,
      deposit: data.deposit,
      utilitiesIncluded: data.utilitiesIncluded,
      utilitiesCost: data.utilitiesCost,
      features: {
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        squareFootage: data.squareFootage,
        furnished: data.furnished,
        parking: data.parking,
        petFriendly: data.petFriendly,
        garden: data.garden,
        balcony: data.balcony,
        airConditioning: data.airConditioning,
        heating: data.heating,
        internet: data.internet,
        laundry: data.laundry,
        gym: data.gym,
        pool: data.pool,
        security: data.security,
      },
      images: [], // This would be handled separately in a real app
      ownerId: 'current-user', // Would come from auth context
      ownerName: 'Current User', // Would come from auth context
      contact: {
        name: data.contactName,
        email: data.contactEmail,
        phone: data.contactPhone,
        whatsapp: data.contactWhatsapp,
        preferredContactMethod: data.preferredContactMethod,
        availableHours: data.availableHours,
      } as PropertyContact,
      availableFrom: data.availableFrom,
      availableTo: data.availableTo,
      isVerified: false,
      verificationStatus: 'pending' as const,
      tags: data.tags ? data.tags.split(',').map(tag => tag.trim()) : undefined,
      nearbyAmenities: data.nearbyAmenities ? data.nearbyAmenities.split(',').map(item => item.trim()) : undefined,
      transportLinks: data.transportLinks ? data.transportLinks.split(',').map(item => item.trim()) : undefined,
    };

    // Trigger the payment process instead of creating property directly
    if (onSubmit) {
      onSubmit(propertyData as PropertyListing);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property Title *
            </label>
            <input
              type="text"
              {...register('title', { required: 'Title is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Modern downtown apartment with city view"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              rows={4}
              {...register('description', { required: 'Description is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Describe your property, its features, and what makes it special..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property Type *
            </label>
            <select
              {...register('type', { required: 'Property type is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select type...</option>
              {propertyTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
            {errors.type && (
              <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Location</h3>
          <button
            type="button"
            onClick={getCurrentLocation}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
          >
            <MapPin className="h-4 w-4" />
            <span className="text-sm">Use Current Location</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Street Address *
            </label>
            <input
              type="text"
              {...register('address', { required: 'Address is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="123 Main Street, Unit 4B"
            />
            {errors.address && (
              <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              City *
            </label>
            <input
              type="text"
              {...register('city', { required: 'City is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Harare"
            />
            {errors.city && (
              <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Country *
            </label>
            <input
              type="text"
              {...register('country', { required: 'Country is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Zimbabwe"
            />
            {errors.country && (
              <p className="mt-1 text-sm text-red-600">{errors.country.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Postal Code
            </label>
            <input
              type="text"
              {...register('postalCode')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="00263"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Neighborhood
            </label>
            <input
              type="text"
              {...register('neighborhood')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="City Center"
            />
          </div>
        </div>

        {mapLocation && (
          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <div className="flex items-center space-x-2 text-green-800">
              <Check className="h-4 w-4" />
              <span className="text-sm">
                Location coordinates: {mapLocation.lat.toFixed(4)}, {mapLocation.lng.toFixed(4)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          <DollarSign className="inline h-5 w-5 mr-2" />
          Pricing & Terms
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Monthly Rent *
            </label>
            <input
              type="number"
              {...register('rentAmount', { required: 'Rent amount is required', min: 1 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="800"
            />
            {errors.rentAmount && (
              <p className="mt-1 text-sm text-red-600">{errors.rentAmount.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Currency
            </label>
            <select
              {...register('currency')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="USD">USD ($)</option>
              <option value="ZWL">ZWL</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Lease Type
            </label>
            <select
              {...register('leaseType')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {leaseTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Security Deposit
            </label>
            <input
              type="number"
              {...register('deposit')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="1600"
            />
          </div>

          <div className="md:col-span-2">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                {...register('utilitiesIncluded')}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="text-sm font-medium text-gray-700">
                Utilities included in rent
              </label>
            </div>
          </div>

          {!watch('utilitiesIncluded') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estimated Monthly Utilities Cost
              </label>
              <input
                type="number"
                {...register('utilitiesCost')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="150"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          <Home className="inline h-5 w-5 mr-2" />
          Property Features
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bedrooms *
            </label>
            <input
              type="number"
              {...register('bedrooms', { required: 'Number of bedrooms is required', min: 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="2"
            />
            {errors.bedrooms && (
              <p className="mt-1 text-sm text-red-600">{errors.bedrooms.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bathrooms *
            </label>
            <input
              type="number"
              step="0.5"
              {...register('bathrooms', { required: 'Number of bathrooms is required', min: 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="2"
            />
            {errors.bathrooms && (
              <p className="mt-1 text-sm text-red-600">{errors.bathrooms.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Square Footage
            </label>
            <input
              type="number"
              {...register('squareFootage')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="900"
            />
          </div>
        </div>

        <div>
          <h4 className="text-md font-medium text-gray-900 mb-3">Amenities & Features</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { key: 'furnished', label: 'Furnished' },
              { key: 'parking', label: 'Parking' },
              { key: 'petFriendly', label: 'Pet Friendly' },
              { key: 'garden', label: 'Garden' },
              { key: 'balcony', label: 'Balcony' },
              { key: 'airConditioning', label: 'Air Conditioning' },
              { key: 'heating', label: 'Heating' },
              { key: 'internet', label: 'Internet' },
              { key: 'laundry', label: 'Laundry' },
              { key: 'gym', label: 'Gym Access' },
              { key: 'pool', label: 'Swimming Pool' },
              { key: 'security', label: 'Security' },
            ].map(feature => (
              <div key={feature.key} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  {...register(feature.key as any)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="text-sm text-gray-700">
                  {feature.label}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          <Phone className="inline h-5 w-5 mr-2" />
          Contact Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contact Name *
            </label>
            <input
              type="text"
              {...register('contactName', { required: 'Contact name is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="John Smith"
            />
            {errors.contactName && (
              <p className="mt-1 text-sm text-red-600">{errors.contactName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              {...register('contactEmail', { required: 'Email is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="john@example.com"
            />
            {errors.contactEmail && (
              <p className="mt-1 text-sm text-red-600">{errors.contactEmail.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              {...register('contactPhone')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="+263 77 123 4567"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              WhatsApp Number
            </label>
            <input
              type="tel"
              {...register('contactWhatsapp')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="+263 77 123 4567"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Preferred Contact Method
            </label>
            <select
              {...register('preferredContactMethod')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Available Hours
            </label>
            <input
              type="text"
              {...register('availableHours')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="9AM - 6PM"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          <Calendar className="inline h-5 w-5 mr-2" />
          Availability
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Available From *
            </label>
            <input
              type="date"
              {...register('availableFrom', { required: 'Available from date is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.availableFrom && (
              <p className="mt-1 text-sm text-red-600">{errors.availableFrom.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Available Until (Optional)
            </label>
            <input
              type="date"
              {...register('availableTo')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-md font-medium text-gray-900 mb-3">Additional Information</h4>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              {...register('tags')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="downtown, modern, city-view, luxury"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nearby Amenities (comma-separated)
            </label>
            <input
              type="text"
              {...register('nearbyAmenities')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Shopping Mall, Restaurants, Banks, Hospital"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Transport Links (comma-separated)
            </label>
            <input
              type="text"
              {...register('transportLinks')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Bus Station (5 min walk), Taxi Rank (2 min walk)"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const steps = [
    { number: 1, title: 'Basic Info', component: renderStep1 },
    { number: 2, title: 'Location', component: renderStep2 },
    { number: 3, title: 'Pricing', component: renderStep3 },
    { number: 4, title: 'Features', component: renderStep4 },
    { number: 5, title: 'Contact & Availability', component: renderStep5 },
  ];

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg">
      {/* Progress Steps */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <React.Fragment key={step.number}>
              <div className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    currentStep === step.number
                      ? 'bg-blue-600 text-white'
                      : currentStep > step.number
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {currentStep > step.number ? <Check className="h-4 w-4" /> : step.number}
                </div>
                <span className="ml-2 text-sm font-medium text-gray-700 hidden sm:block">
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 mx-4">
                  <div
                    className={`h-1 rounded ${
                      currentStep > step.number ? 'bg-green-600' : 'bg-gray-200'
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit(onFormSubmit)}>
        <div className="p-6 min-h-[500px]">
          {steps[currentStep - 1].component()}
        </div>

        {/* Form Actions */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <div className="flex justify-between">
            <div>
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                >
                  Previous
                </button>
              )}
            </div>

            <div className="flex space-x-3">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
              )}

              {currentStep < steps.length ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Creating Listing...</span>
                    </div>
                  ) : (
                    isEditing ? 'Update Listing' : 'Proceed to Payment'
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PropertyListingForm;
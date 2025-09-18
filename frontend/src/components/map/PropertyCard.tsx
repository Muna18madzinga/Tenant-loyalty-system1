import React, { useState } from 'react';
import {
  XMarkIcon,
  PencilIcon,
  TrashIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  HomeIcon,
  UserIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { HeartIcon, ShareIcon } from '@heroicons/react/24/solid';
import type { Property } from '../../types/property';
import { propertyService } from '../../services/propertyService';
import { useAuth } from '../../contexts/AuthContext';

interface PropertyCardProps {
  property: Property;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onClose,
  onEdit,
  onDelete
}) => {
  const { user } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  const isOwner = user?.id === property.ownerId;
  const hasImages = property.images && property.images.length > 0;

  const handleDelete = async () => {
    if (!user || !isOwner) return;

    const confirmed = window.confirm('Are you sure you want to delete this property? This action cannot be undone.');
    if (!confirmed) return;

    try {
      setLoading(true);
      await propertyService.deleteProperty(property.id, user.id);
      onDelete?.();
      onClose();
    } catch (error) {
      console.error('Error deleting property:', error);
      alert('Failed to delete property. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (status: 'available' | 'rented' | 'pending' | 'maintenance') => {
    if (!user || !isOwner) return;

    try {
      setLoading(true);
      await propertyService.updatePropertyStatus(property.id, status, user.id);
      // Refresh the property data
      window.location.reload(); // Simple refresh - you might want to implement proper state management
    } catch (error) {
      console.error('Error updating property status:', error);
      alert('Failed to update property status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleContact = (method: 'phone' | 'email' | 'whatsapp') => {
    switch (method) {
      case 'phone':
        window.open(`tel:${property.contact.phone}`, '_self');
        break;
      case 'email':
        window.open(`mailto:${property.contact.email}?subject=Inquiry about ${property.title}`, '_self');
        break;
      case 'whatsapp':
        if (property.contact.whatsapp) {
          window.open(`https://wa.me/${property.contact.whatsapp.replace(/[^\d]/g, '')}?text=Hi, I'm interested in your property: ${property.title}`, '_blank');
        }
        break;
    }
  };

  const nextImage = () => {
    if (hasImages) {
      setCurrentImageIndex((prev) => (prev + 1) % property.images.length);
    }
  };

  const prevImage = () => {
    if (hasImages) {
      setCurrentImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
    }
  };

  const formatPrice = (price: number) => {
    // Use appropriate locale for Zimbabwe
    const locale = property.currency === 'USD' ? 'en-US' : 'en-ZW';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: property.currency || 'USD'
    }).format(price);
  };

  return (
    <div className="bg-white rounded-lg shadow-xl border max-h-[calc(100vh-2rem)] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-xl font-semibold text-gray-900 truncate flex-1">
          {property.title}
        </h2>
        <div className="flex items-center gap-2 ml-4">
          {!isOwner && (
            <>
              <button
                onClick={() => setIsFavorited(!isFavorited)}
                className={`p-2 rounded-full ${isFavorited ? 'text-red-500' : 'text-gray-400'} hover:bg-gray-100`}
              >
                <HeartIcon className="h-5 w-5" />
              </button>
              <button
                onClick={() => navigator.share?.({ title: property.title, url: window.location.href })}
                className="p-2 rounded-full text-gray-400 hover:bg-gray-100"
              >
                <ShareIcon className="h-5 w-5" />
              </button>
            </>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-400 hover:bg-gray-100"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      {hasImages && (
        <div className="relative">
          <img
            src={property.images[currentImageIndex].url}
            alt={property.images[currentImageIndex].caption || property.title}
            className="w-full h-48 object-cover"
          />
          {property.images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
              >
                ‹
              </button>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
              >
                ›
              </button>
              <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
                {property.images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-2 h-2 rounded-full ${
                      index === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Price and Status */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {formatPrice(property.rent)}<span className="text-sm font-normal text-gray-500">/month</span>
            </div>
            {property.deposit && (
              <div className="text-sm text-gray-600">
                Deposit: {formatPrice(property.deposit)}
              </div>
            )}
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            property.status === 'available' ? 'bg-green-100 text-green-800' :
            property.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            property.status === 'rented' ? 'bg-red-100 text-red-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
          </span>
        </div>

        {/* Property Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <HomeIcon className="h-4 w-4 text-gray-400" />
            <span>{property.type.charAt(0).toUpperCase() + property.type.slice(1)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>🛏️ {property.features.bedrooms} bedrooms</span>
          </div>
          <div className="flex items-center gap-2">
            <span>🚿 {property.features.bathrooms} bathrooms</span>
          </div>
          {property.features.squareFootage && (
            <div className="flex items-center gap-2">
              <span>📐 {property.features.squareFootage} sq ft</span>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="flex flex-wrap gap-2">
          {property.features.furnished && (
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Furnished</span>
          )}
          {property.features.petFriendly && (
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Pet Friendly</span>
          )}
          {property.features.parking && (
            <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">Parking</span>
          )}
          {property.features.airConditioning && (
            <span className="px-2 py-1 bg-cyan-100 text-cyan-800 text-xs rounded-full">AC</span>
          )}
          {property.features.balcony && (
            <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">Balcony</span>
          )}
          {property.features.garden && (
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Garden</span>
          )}
          {property.features.security && (
            <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Security</span>
          )}
        </div>

        {/* Description */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
          <p className="text-gray-600 text-sm leading-relaxed">{property.description}</p>
        </div>

        {/* Location */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <MapPinIcon className="h-4 w-4" />
            Location
          </h3>
          <p className="text-gray-600 text-sm">
            {property.location.address}, {property.location.city}, {property.location.state}
          </p>
        </div>

        {/* Utilities and Amenities */}
        {(property.utilities?.length ?? 0) > 0 && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Utilities Included</h3>
            <div className="flex flex-wrap gap-1">
              {property.utilities?.map((utility, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  {utility}
                </span>
              ))}
            </div>
          </div>
        )}

        {(property.nearbyAmenities?.length ?? 0) > 0 && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Nearby Amenities</h3>
            <div className="flex flex-wrap gap-1">
              {property.nearbyAmenities?.map((amenity, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                  {amenity}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Property Manager Info */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <UserIcon className="h-4 w-4" />
            Property Manager
          </h3>
          <div className="space-y-2">
            <p className="text-gray-600 text-sm">{property.contact.name}</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleContact('phone')}
                className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full hover:bg-blue-200"
              >
                <PhoneIcon className="h-3 w-3" />
                Call
              </button>
              <button
                onClick={() => handleContact('email')}
                className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full hover:bg-green-200"
              >
                <EnvelopeIcon className="h-3 w-3" />
                Email
              </button>
              {property.contact.whatsapp && (
                <button
                  onClick={() => handleContact('whatsapp')}
                  className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full hover:bg-green-200"
                >
                  💬 WhatsApp
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="text-xs text-gray-500 space-y-1">
          {property.availableFrom && (
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-3 w-3" />
              <span>Available from: {new Date(property.availableFrom).toLocaleDateString()}</span>
            </div>
          )}
          {property.leaseTerm && (
            <div>Lease term: {property.leaseTerm}</div>
          )}
          <div>Listed: {new Date(property.createdAt).toLocaleDateString()}</div>
        </div>

        {/* Owner Actions */}
        {isOwner && (
          <div className="border-t pt-4 space-y-3">
            <h3 className="font-semibold text-gray-900">Manage Property</h3>

            {/* Status Update */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Update Status</label>
              <select
                value={property.status}
                onChange={(e) => handleStatusUpdate(e.target.value as any)}
                disabled={loading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="available">Available</option>
                <option value="pending">Pending</option>
                <option value="rented">Rented</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={onEdit}
                disabled={loading}
                className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                <PencilIcon className="h-4 w-4" />
                Edit
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="flex items-center gap-1 px-3 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                <TrashIcon className="h-4 w-4" />
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
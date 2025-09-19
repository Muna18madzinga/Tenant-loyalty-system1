import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import PropertyListingForm from './PropertyListingForm';
import PropertyListingPayment from './PropertyListingPayment';

// Local PropertyListing interface
interface PropertyListing {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
    city: string;
    state?: string;
    country: string;
    postalCode?: string;
    neighborhood?: string;
  };
  rentAmount: number;
  currency: string;
  leaseType: string;
  deposit: number;
  utilitiesIncluded?: boolean;
  utilitiesCost?: number;
  features: {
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
  };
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

interface PropertyListingContainerProps {
  onComplete?: (property: PropertyListing) => void;
  onCancel?: () => void;
  initialData?: Partial<PropertyListing>;
}

type ContainerStep = 'form' | 'payment' | 'success';

const PropertyListingContainer: React.FC<PropertyListingContainerProps> = ({
  onComplete,
  onCancel,
  initialData,
}) => {
  const [currentStep, setCurrentStep] = useState<ContainerStep>('form');
  const [propertyData, setPropertyData] = useState<Partial<PropertyListing> | null>(null);
  const [createdProperty, setCreatedProperty] = useState<PropertyListing | null>(null);

  const handleFormSubmit = (data: PropertyListing) => {
    setPropertyData(data);
    setCurrentStep('payment');
  };

  const handlePaymentSuccess = (property: PropertyListing) => {
    setCreatedProperty(property);
    setCurrentStep('success');

    // Call the completion callback after a short delay
    setTimeout(() => {
      if (onComplete) {
        onComplete(property);
      }
    }, 2000);
  };

  const handleBackToForm = () => {
    setCurrentStep('form');
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'form':
        return (
          <PropertyListingForm
            onSubmit={handleFormSubmit}
            onCancel={handleCancel}
            initialData={initialData}
          />
        );

      case 'payment':
        return propertyData ? (
          <PropertyListingPayment
            propertyData={propertyData}
            onPaymentSuccess={handlePaymentSuccess}
            onCancel={handleBackToForm}
          />
        ) : null;

      case 'success':
        return (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                  <svg
                    className="h-8 w-8 text-green-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>

                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  🎉 Property Listed Successfully!
                </h2>

                <p className="text-gray-600 mb-6">
                  Your property "{createdProperty?.title}" has been successfully listed and is now visible to potential tenants.
                </p>

                <div className="bg-blue-50 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-blue-900 font-medium">Points Earned:</span>
                    <span className="text-blue-600 font-bold text-lg">+75 Points</span>
                  </div>
                  <p className="text-blue-700 text-xs mt-1">
                    Property listing bonus + payment completion
                  </p>
                </div>

                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <svg className="h-4 w-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Your listing is now live</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <svg className="h-4 w-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Verification process initiated</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <svg className="h-4 w-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Email notifications enabled</span>
                  </div>
                </div>

                <div className="mt-8">
                  <button
                    onClick={() => window.location.href = '/dashboard'}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 transition-colors"
                  >
                    Go to Dashboard
                  </button>
                </div>

                <p className="text-xs text-gray-500 mt-4">
                  You will receive email notifications when tenants inquire about your property.
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div>
      <Toaster position="top-right" />
      {renderCurrentStep()}
    </div>
  );
};

export default PropertyListingContainer;
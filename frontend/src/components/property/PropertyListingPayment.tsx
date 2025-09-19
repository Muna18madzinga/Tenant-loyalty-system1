import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import toast, { Toaster } from 'react-hot-toast';
import {
  CreditCard,
  Smartphone,
  Shield,
  Lock,
  Check,
  ArrowLeft,
  Home,
  Star
} from 'lucide-react';

// Import payment components
import OrderSummary from '../payment/OrderSummary';
import PaymentMethodSelector from '../payment/PaymentMethodSelector';
import CardPaymentForm from '../payment/CardPaymentForm';
import MobileMoneyForm from '../payment/MobileMoneyForm';
import PayPalPaymentForm from '../payment/PayPalPaymentForm';
import PaymentProgress from '../payment/PaymentProgress';
import ReceiptModal from '../payment/ReceiptModal';

import { propertyService } from '../../services/propertyService';

// Local payment type definitions
type PaymentMethod = 'card' | 'mobile_money' | 'paypal' | 'other';

interface OrderItem {
  id: string;
  name: string;
  description?: string;
  amount: number;
  quantity: number;
  category?: string;
}

interface OrderData {
  items: OrderItem[];
  subtotal: number;
  fees: {
    processing: number;
    service: number;
    tax?: number;
  };
  total: number;
  currency: string;
  orderId: string;
  customerInfo?: {
    email: string;
    name: string;
    phone?: string;
  };
}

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

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_...');

interface PropertyListingPaymentProps {
  propertyData: Partial<PropertyListing>;
  onPaymentSuccess: (property: PropertyListing) => void;
  onCancel: () => void;
}

const PropertyListingPayment: React.FC<PropertyListingPaymentProps> = ({
  propertyData,
  onPaymentSuccess,
  onCancel,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  const [paymentProgress, setPaymentProgress] = useState<{
    step: 'form' | 'processing' | 'success' | 'error';
    message?: string;
  }>({ step: 'form' });
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentResult, setPaymentResult] = useState<any>(null);
  const [createdProperty, setCreatedProperty] = useState<PropertyListing | null>(null);

  // Property listing pricing tiers
  const getListingTier = () => {
    const features = propertyData.features || {};
    const hasMultipleImages = (propertyData.images?.length || 0) > 3;
    const isPremiumType = ['house', 'commercial', 'office'].includes(propertyData.type || '');

    if (hasMultipleImages || isPremiumType || features.pool || features.gym) {
      return {
        tier: 'Premium',
        price: 25,
        features: [
          'Featured listing for 30 days',
          'Priority placement in search results',
          'Unlimited property photos',
          'Social media promotion',
          'Property verification fast-track',
          'Advanced analytics dashboard'
        ]
      };
    } else if (features.furnished || features.parking || features.security) {
      return {
        tier: 'Standard',
        price: 15,
        features: [
          'Active listing for 30 days',
          'Up to 10 property photos',
          'Basic property verification',
          'Email inquiry notifications',
          'Standard search visibility'
        ]
      };
    } else {
      return {
        tier: 'Basic',
        price: 5,
        features: [
          'Active listing for 15 days',
          'Up to 5 property photos',
          'Basic listing visibility',
          'Email inquiry notifications'
        ]
      };
    }
  };

  const listingTier = getListingTier();

  // Create order data for payment
  const orderData: OrderData = {
    items: [
      {
        id: 'property-listing',
        name: `${listingTier.tier} Property Listing`,
        description: `${propertyData.title || 'Property'} - ${propertyData.location?.city || 'Location'}`,
        amount: listingTier.price,
        quantity: 1,
      },
    ],
    subtotal: listingTier.price,
    fees: {
      processing: Math.round(listingTier.price * 0.029 * 100) / 100, // 2.9% processing fee
      service: 2.00,
    },
    total: listingTier.price + Math.round(listingTier.price * 0.029 * 100) / 100 + 2.00,
    currency: 'USD',
    landlordName: propertyData.ownerName,
    propertyReference: `${propertyData.type?.toUpperCase()}-${Date.now().toString().slice(-4)}`,
  };

  const handlePaymentStart = () => {
    setPaymentProgress({ step: 'processing', message: 'Processing your listing payment...' });
  };

  const handlePaymentSuccess = async (result: any) => {
    try {
      setPaymentProgress({ step: 'processing', message: 'Creating your property listing...' });

      // Create the property listing after successful payment
      const propertyToCreate = {
        ...propertyData,
        ownerId: 'current-user', // Would come from auth context
        ownerName: 'Current User', // Would come from auth context
        isVerified: listingTier.tier === 'Premium', // Premium listings get instant verification
        verificationStatus: listingTier.tier === 'Premium' ? 'verified' as const : 'pending' as const,
      };

      const property = await propertyService.createProperty(propertyToCreate);
      setCreatedProperty(property);
      setPaymentResult(result);

      setPaymentProgress({ step: 'success', message: 'Property listed successfully! 🎉' });

      const pointsEarned = listingTier.tier === 'Premium' ? 100 : listingTier.tier === 'Standard' ? 75 : 50;
      toast.success(`Property listed successfully! You earned ${pointsEarned} points! 🎉`);

      setTimeout(() => {
        setShowReceipt(true);
        onPaymentSuccess(property);
      }, 2000);

    } catch (error) {
      console.error('Error creating property after payment:', error);
      setPaymentProgress({
        step: 'error',
        message: 'Payment successful but failed to create listing. Please contact support.'
      });
      toast.error('Failed to create property listing. Please contact support.');
    }
  };

  const handlePaymentError = (error: string) => {
    setPaymentProgress({ step: 'error', message: error });
    toast.error(error);
  };

  const paymentMethods = [
    {
      id: 'card' as const,
      name: 'Credit/Debit Card',
      description: 'Visa, Mastercard, American Express',
      icon: <CreditCard className="h-5 w-5" />,
      available: true
    },
    {
      id: 'mobile-money' as const,
      name: 'Mobile Money',
      description: 'EcoCash, OneMoney',
      icon: <Smartphone className="h-5 w-5" />,
      available: true
    },
    {
      id: 'paypal' as const,
      name: 'PayPal',
      description: 'Pay with your PayPal account',
      icon: (
        <div className="h-5 w-5 bg-blue-600 rounded flex items-center justify-center">
          <span className="text-white text-xs font-bold">P</span>
        </div>
      ),
      available: true
    },
  ];

  const renderPaymentForm = () => {
    switch (selectedMethod) {
      case 'card':
        return (
          <Elements stripe={stripePromise}>
            <CardPaymentForm
              orderData={orderData}
              onPaymentStart={handlePaymentStart}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentError={handlePaymentError}
              onProgressUpdate={(message) =>
                setPaymentProgress({ step: 'processing', message })
              }
            />
          </Elements>
        );
      case 'mobile-money':
        return (
          <MobileMoneyForm
            orderData={orderData}
            onPaymentStart={handlePaymentStart}
            onPaymentSuccess={handlePaymentSuccess}
            onPaymentError={handlePaymentError}
            onProgressUpdate={(message) =>
              setPaymentProgress({ step: 'processing', message })
            }
          />
        );
      case 'paypal':
        return (
          <PayPalScriptProvider options={{
            clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID || 'test-client-id',
            currency: orderData.currency
          }}>
            <PayPalPaymentForm
              orderData={orderData}
              onPaymentStart={handlePaymentStart}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentError={handlePaymentError}
            />
          </PayPalScriptProvider>
        );
      default:
        return null;
    }
  };

  if (paymentProgress.step === 'processing') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <PaymentProgress
          step={paymentProgress.step}
          message={paymentProgress.message}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onCancel}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Listing</span>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                  <Home className="h-6 w-6 mr-2" />
                  Complete Your Property Listing
                </h1>
                <p className="text-gray-600">Secure payment to publish your property</p>
              </div>
            </div>

            {/* Security indicators */}
            <div className="flex items-center space-x-4 text-sm text-green-600">
              <div className="flex items-center space-x-1">
                <Shield className="h-4 w-4" />
                <span>SSL Secured</span>
              </div>
              <div className="flex items-center space-x-1">
                <Lock className="h-4 w-4" />
                <span>PCI Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {/* Property Summary */}
              <div className="p-6 border-b border-gray-200 bg-blue-50">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Your Property Listing
                </h2>
                <div className="flex items-start space-x-4">
                  <div className="w-20 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                    <Home className="h-8 w-8 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{propertyData.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {propertyData.location?.address}, {propertyData.location?.city}
                    </p>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>{propertyData.features?.bedrooms} bed</span>
                      <span>{propertyData.features?.bathrooms} bath</span>
                      <span>${propertyData.rentAmount}/month</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 bg-white px-3 py-1 rounded-full">
                    <Star className="h-4 w-4 text-yellow-400" />
                    <span className="text-sm font-medium text-gray-900">{listingTier.tier}</span>
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Choose Payment Method
                </h2>
                <PaymentMethodSelector
                  methods={paymentMethods}
                  selected={selectedMethod}
                  onSelect={setSelectedMethod}
                />
              </div>

              {/* Payment Form */}
              <div className="p-6">
                {renderPaymentForm()}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1 space-y-6">
            {/* Listing Package Details */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Star className="h-5 w-5 text-yellow-400 mr-2" />
                {listingTier.tier} Package
              </h3>
              <div className="space-y-3">
                {listingTier.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <OrderSummary orderData={orderData} />

            {/* Benefits Reminder */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
              <h4 className="font-semibold text-gray-900 mb-3">Why list with us?</h4>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex items-center space-x-2">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Reach thousands of potential tenants</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Earn loyalty points for every action</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>Professional property verification</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="h-4 w-4 text-green-500" />
                  <span>24/7 customer support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && paymentResult && createdProperty && (
        <ReceiptModal
          isOpen={showReceipt}
          onClose={() => setShowReceipt(false)}
          orderData={orderData}
          paymentResult={paymentResult}
        />
      )}
    </div>
  );
};

export default PropertyListingPayment;
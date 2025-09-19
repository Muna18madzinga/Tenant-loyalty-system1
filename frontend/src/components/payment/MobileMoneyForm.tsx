import React, { useState } from 'react';
import { Smartphone, Shield, User, Phone, AlertCircle } from 'lucide-react';

// Local type definitions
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

interface PaymentFormData {
  email: string;
  name: string;
  phone?: string;
  saveCard?: boolean;
}

interface MobileMoneyFormProps {
  orderData: OrderData;
  onPaymentStart: () => void;
  onPaymentSuccess: (result: any) => void;
  onPaymentError: (error: string) => void;
  onProgressUpdate: (message: string) => void;
}

type MobileMoneyProvider = 'ecocash' | 'onemoney' | 'telecash';

interface MobileMoneyFormData extends PaymentFormData {
  provider: MobileMoneyProvider;
  phoneNumber: string;
  countryCode: string;
}

const MobileMoneyForm: React.FC<MobileMoneyFormProps> = ({
  orderData,
  onPaymentStart,
  onPaymentSuccess,
  onPaymentError,
  onProgressUpdate,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [formData, setFormData] = useState<MobileMoneyFormData>({
    email: '',
    name: '',
    provider: 'ecocash',
    phoneNumber: '',
    countryCode: '+263',
  });

  const providers = [
    {
      id: 'ecocash' as const,
      name: 'EcoCash',
      description: 'Pay with EcoCash mobile wallet',
      color: 'bg-green-500',
      textColor: 'text-green-700',
      bgLight: 'bg-green-50',
      available: true,
    },
    {
      id: 'onemoney' as const,
      name: 'OneMoney',
      description: 'Pay with OneMoney mobile wallet',
      color: 'bg-blue-500',
      textColor: 'text-blue-700',
      bgLight: 'bg-blue-50',
      available: true,
    },
    {
      id: 'telecash' as const,
      name: 'TeleCash',
      description: 'Pay with TeleCash mobile wallet',
      color: 'bg-purple-500',
      textColor: 'text-purple-700',
      bgLight: 'bg-purple-50',
      available: false,
    },
  ];

  const countryCodes = [
    { code: '+263', country: 'Zimbabwe', flag: '🇿🇼' },
    { code: '+254', country: 'Kenya', flag: '🇰🇪' },
    { code: '+255', country: 'Tanzania', flag: '🇹🇿' },
    { code: '+256', country: 'Uganda', flag: '🇺🇬' },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProviderChange = (provider: MobileMoneyProvider) => {
    setFormData((prev) => ({ ...prev, provider }));
  };

  const validateForm = (): string | null => {
    if (!formData.name.trim()) {
      return 'Please enter your full name';
    }
    if (!formData.email.trim()) {
      return 'Please enter your email address';
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      return 'Please enter a valid email address';
    }
    if (!formData.phoneNumber.trim()) {
      return 'Please enter your mobile money phone number';
    }
    if (!/^\d{9,}$/.test(formData.phoneNumber.replace(/\s/g, ''))) {
      return 'Please enter a valid phone number';
    }
    return null;
  };

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)} ${numbers.slice(3)}`;
    if (numbers.length <= 9) return `${numbers.slice(0, 3)} ${numbers.slice(3, 6)} ${numbers.slice(6)}`;
    return `${numbers.slice(0, 3)} ${numbers.slice(3, 6)} ${numbers.slice(6, 9)}`;
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatPhoneNumber(e.target.value);
    setFormData((prev) => ({ ...prev, phoneNumber: formattedValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      onPaymentError(validationError);
      return;
    }

    setIsProcessing(true);
    onPaymentStart();

    try {
      onProgressUpdate('Initiating mobile money payment...');
      await new Promise(resolve => setTimeout(resolve, 1500));

      const selectedProvider = providers.find(p => p.id === formData.provider);
      const fullPhoneNumber = `${formData.countryCode}${formData.phoneNumber.replace(/\s/g, '')}`;

      onProgressUpdate(`Sending payment request to ${selectedProvider?.name}...`);
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Show USSD/confirmation step
      setAwaitingConfirmation(true);
      onProgressUpdate('Please confirm the payment on your mobile device...');

      // Simulate user confirming on mobile device
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Mock successful payment
      const mockPaymentResult = {
        id: `mm_${Date.now()}`,
        amount: Math.round(orderData.total * 100),
        currency: orderData.currency.toLowerCase(),
        status: 'succeeded',
        payment_method: {
          type: 'mobile_money',
          provider: formData.provider,
          phone_number: fullPhoneNumber,
        },
        billing_details: {
          name: formData.name,
          email: formData.email,
          phone: fullPhoneNumber,
        },
        created: Date.now(),
        transaction_reference: `TXN${Date.now()}`,
        receipt_url: `https://example.com/receipt/mm_${Date.now()}`,
      };

      onProgressUpdate('Payment confirmed successfully!');
      onPaymentSuccess(mockPaymentResult);

    } catch (error) {
      console.error('Mobile money payment failed:', error);
      onPaymentError(error instanceof Error ? error.message : 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
      setAwaitingConfirmation(false);
    }
  };

  const selectedProvider = providers.find(p => p.id === formData.provider);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Provider Selection */}
      <div>
        <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <Smartphone className="h-5 w-5 mr-2" />
          Choose Your Mobile Money Provider
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {providers.map((provider) => (
            <div
              key={provider.id}
              className={`relative rounded-lg border p-4 cursor-pointer transition-all ${
                provider.available
                  ? `hover:shadow-md ${
                      formData.provider === provider.id
                        ? `border-2 ${provider.textColor} ${provider.bgLight}`
                        : 'border-gray-200 hover:border-gray-300'
                    }`
                  : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
              }`}
              onClick={() => provider.available && handleProviderChange(provider.id)}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`w-10 h-6 rounded ${provider.color} flex items-center justify-center`}
                >
                  <span className="text-white text-xs font-bold">
                    {provider.name[0]}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{provider.name}</h4>
                  <p className="text-sm text-gray-500">{provider.description}</p>
                </div>
                <div
                  className={`w-4 h-4 border-2 rounded-full ${
                    formData.provider === provider.id && provider.available
                      ? `${provider.color} border-transparent`
                      : 'border-gray-300'
                  }`}
                >
                  {formData.provider === provider.id && provider.available && (
                    <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Personal Information */}
      <div>
        <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2" />
          Personal Information
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="John Doe"
              disabled={isProcessing}
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="john@example.com"
              disabled={isProcessing}
            />
          </div>
        </div>
      </div>

      {/* Phone Number */}
      <div>
        <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <Phone className="h-5 w-5 mr-2" />
          Mobile Money Number
        </h3>
        <div className="flex space-x-2">
          <div className="w-32">
            <select
              name="countryCode"
              value={formData.countryCode}
              onChange={handleInputChange}
              disabled={isProcessing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {countryCodes.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.flag} {country.code}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handlePhoneNumberChange}
              placeholder="77 123 4567"
              disabled={isProcessing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Enter the phone number registered with your {selectedProvider?.name} account
        </p>
      </div>

      {/* Instructions */}
      {selectedProvider && (
        <div className={`p-4 ${selectedProvider.bgLight} rounded-lg`}>
          <div className="flex items-start space-x-2">
            <AlertCircle className={`h-5 w-5 ${selectedProvider.textColor} mt-0.5`} />
            <div className="text-sm">
              <p className={`font-medium ${selectedProvider.textColor}`}>
                {selectedProvider.name} Payment Instructions
              </p>
              <ul className={`mt-2 space-y-1 ${selectedProvider.textColor.replace('700', '600')}`}>
                <li>• You will receive a USSD prompt on your mobile device</li>
                <li>• Enter your {selectedProvider.name} PIN to authorize the payment</li>
                <li>• Keep your phone nearby during the payment process</li>
                <li>• The payment will be deducted from your {selectedProvider.name} wallet</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Awaiting Confirmation */}
      {awaitingConfirmation && (
        <div className="p-4 bg-yellow-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="animate-pulse h-3 w-3 bg-yellow-400 rounded-full"></div>
            <p className="text-yellow-800 font-medium">Awaiting mobile confirmation...</p>
          </div>
          <p className="text-yellow-700 text-sm mt-1">
            Please check your mobile device and confirm the payment of {' '}
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: orderData.currency,
            }).format(orderData.total)}
          </p>
        </div>
      )}

      {/* Security Notice */}
      <div className="p-3 bg-green-50 rounded-lg">
        <div className="flex items-start space-x-2">
          <Shield className="h-5 w-5 text-green-600 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-green-800">Secure Mobile Payment</p>
            <p className="text-green-600">
              All mobile money transactions are encrypted and processed through secure channels.
              Your mobile wallet PIN is never shared with us.
            </p>
          </div>
        </div>
      </div>

      {/* Pay Button */}
      <button
        type="submit"
        disabled={isProcessing || awaitingConfirmation}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isProcessing ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
            <span>Processing Payment...</span>
          </div>
        ) : awaitingConfirmation ? (
          'Awaiting Mobile Confirmation...'
        ) : (
          `Pay ${new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: orderData.currency,
          }).format(orderData.total)} with ${selectedProvider?.name}`
        )}
      </button>
    </form>
  );
};

export default MobileMoneyForm;
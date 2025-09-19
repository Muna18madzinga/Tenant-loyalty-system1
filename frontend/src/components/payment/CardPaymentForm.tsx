import React, { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { CreditCard, Shield, User, Mail } from 'lucide-react';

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

interface CardPaymentFormProps {
  orderData: OrderData;
  onPaymentStart: () => void;
  onPaymentSuccess: (result: any) => void;
  onPaymentError: (error: string) => void;
  onProgressUpdate: (message: string) => void;
}

const CardPaymentForm: React.FC<CardPaymentFormProps> = ({
  orderData,
  onPaymentStart,
  onPaymentSuccess,
  onPaymentError,
  onProgressUpdate,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState<PaymentFormData>({
    email: '',
    name: '',
    saveCard: false,
  });
  const [cardComplete, setCardComplete] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
        iconColor: '#424770',
      },
      invalid: {
        color: '#9e2146',
        iconColor: '#fa755a',
      },
    },
    hidePostalCode: false,
  };

  const handleCardChange = (event: any) => {
    setCardComplete(event.complete);
    setCardError(event.error ? event.error.message : null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validateForm = (): string | null => {
    if (!formData.name.trim()) {
      return 'Please enter the cardholder name';
    }
    if (!formData.email.trim()) {
      return 'Please enter your email address';
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      return 'Please enter a valid email address';
    }
    if (!cardComplete) {
      return 'Please complete your card information';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      onPaymentError('Payment system not loaded. Please try again.');
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      onPaymentError(validationError);
      return;
    }

    setIsProcessing(true);
    onPaymentStart();
    onProgressUpdate('Validating payment information...');

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      onPaymentError('Card information not found. Please try again.');
      setIsProcessing(false);
      return;
    }

    try {
      // Create payment method
      onProgressUpdate('Creating payment method...');
      const { error: methodError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: formData.name,
          email: formData.email,
        },
      });

      if (methodError) {
        throw new Error(methodError.message);
      }

      // In a real implementation, you would create a payment intent on your server
      // and confirm it here. For this demo, we'll simulate the process.
      onProgressUpdate('Processing payment...');

      // Simulate server communication delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate payment success
      const mockPaymentResult = {
        id: `pi_${Date.now()}`,
        amount: Math.round(orderData.total * 100), // Convert to cents
        currency: orderData.currency.toLowerCase(),
        status: 'succeeded',
        payment_method: {
          id: paymentMethod.id,
          type: 'card',
          card: {
            brand: paymentMethod.card?.brand || 'visa',
            last4: paymentMethod.card?.last4 || '4242',
            exp_month: paymentMethod.card?.exp_month || 12,
            exp_year: paymentMethod.card?.exp_year || 2025,
          },
        },
        billing_details: paymentMethod.billing_details,
        created: Date.now(),
        receipt_url: `https://example.com/receipt/${Date.now()}`,
      };

      onProgressUpdate('Payment successful!');
      onPaymentSuccess(mockPaymentResult);

    } catch (error) {
      console.error('Payment failed:', error);
      onPaymentError(error instanceof Error ? error.message : 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Billing Information */}
      <div>
        <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2" />
          Billing Information
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Cardholder Name *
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

      {/* Card Information */}
      <div>
        <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <CreditCard className="h-5 w-5 mr-2" />
          Card Information
        </h3>
        <div
          className={`p-3 border rounded-md ${
            cardError ? 'border-red-300' : 'border-gray-300'
          } focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500`}
        >
          <CardElement
            options={cardElementOptions}
            onChange={handleCardChange}
          />
        </div>
        {cardError && (
          <p className="mt-2 text-sm text-red-600">{cardError}</p>
        )}
      </div>

      {/* Save Card Option */}
      <div className="flex items-center">
        <input
          id="saveCard"
          name="saveCard"
          type="checkbox"
          checked={formData.saveCard}
          onChange={handleInputChange}
          disabled={isProcessing}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="saveCard" className="ml-2 block text-sm text-gray-900">
          Securely save this card for future payments
        </label>
      </div>

      {/* Security Notice */}
      <div className="p-3 bg-green-50 rounded-lg">
        <div className="flex items-start space-x-2">
          <Shield className="h-5 w-5 text-green-600 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-green-800">Your payment is secure</p>
            <p className="text-green-600">
              We use industry-standard encryption to protect your card information.
              Your details are never stored on our servers.
            </p>
          </div>
        </div>
      </div>

      {/* Pay Button */}
      <button
        type="submit"
        disabled={!stripe || isProcessing || !cardComplete || !formData.name || !formData.email}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isProcessing ? (
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
            <span>Processing Payment...</span>
          </div>
        ) : (
          `Pay ${new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: orderData.currency,
          }).format(orderData.total)}`
        )}
      </button>

      {/* Payment Methods */}
      <div className="text-center pt-4">
        <p className="text-xs text-gray-500 mb-2">We accept</p>
        <div className="flex justify-center space-x-3">
          {['Visa', 'Mastercard', 'American Express'].map((brand) => (
            <div
              key={brand}
              className="w-8 h-5 bg-gray-100 rounded border flex items-center justify-center text-xs font-bold text-gray-600"
            >
              {brand[0]}
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};

export default CardPaymentForm;
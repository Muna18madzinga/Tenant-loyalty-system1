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
  Check
} from 'lucide-react';

// Import components we'll create
import OrderSummary from '../components/payment/OrderSummary';
import PaymentMethodSelector from '../components/payment/PaymentMethodSelector';
import CardPaymentForm from '../components/payment/CardPaymentForm';
import MobileMoneyForm from '../components/payment/MobileMoneyForm';
import PayPalPaymentForm from '../components/payment/PayPalPaymentForm';
import PaymentProgress from '../components/payment/PaymentProgress';
import ReceiptModal from '../components/payment/ReceiptModal';

// Stripe configuration - replace with your publishable key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_...');

export type PaymentMethod = 'card' | 'mobile-money' | 'paypal' | 'other';

export interface OrderItem {
  id: string;
  name: string;
  description?: string;
  amount: number;
  quantity: number;
}

export interface OrderData {
  items: OrderItem[];
  subtotal: number;
  fees: {
    processing: number;
    service: number;
  };
  total: number;
  currency: string;
  landlordName?: string;
  propertyReference?: string;
}

export interface PaymentFormData {
  email: string;
  name: string;
  phone?: string;
  saveCard?: boolean;
}

const PaymentPage: React.FC = () => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  const [paymentProgress, setPaymentProgress] = useState<{
    step: 'form' | 'processing' | 'success' | 'error';
    message?: string;
  }>({ step: 'form' });
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentResult, setPaymentResult] = useState<any>(null);

  // Mock order data - this would come from props or context in real app
  const orderData: OrderData = {
    items: [
      {
        id: '1',
        name: 'Monthly Rent',
        description: 'Apartment 2B - October 2023',
        amount: 1200.00,
        quantity: 1
      },
      {
        id: '2',
        name: 'Utilities',
        description: 'Water, Electricity, Internet',
        amount: 150.00,
        quantity: 1
      }
    ],
    subtotal: 1350.00,
    fees: {
      processing: 27.00,
      service: 15.00
    },
    total: 1392.00,
    currency: 'USD',
    landlordName: 'Property Management Co.',
    propertyReference: 'PROP-2023-001'
  };

  const handlePaymentStart = () => {
    setPaymentProgress({ step: 'processing', message: 'Initializing payment...' });
  };

  const handlePaymentSuccess = (result: any) => {
    setPaymentResult(result);
    setPaymentProgress({ step: 'success', message: 'Payment completed successfully!' });
    toast.success('Payment completed successfully!');
    setTimeout(() => {
      setShowReceipt(true);
    }, 1500);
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
    {
      id: 'other' as const,
      name: 'Other Methods',
      description: 'Bank transfer, Crypto (coming soon)',
      icon: <div className="h-5 w-5 bg-gray-400 rounded" />,
      available: false
    }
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
        return (
          <div className="p-8 text-center text-gray-500">
            <p>This payment method is coming soon!</p>
          </div>
        );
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
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Secure Payment</h1>
              <p className="text-gray-600">Complete your payment safely and securely</p>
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
              <div className="flex items-center space-x-1">
                <Check className="h-4 w-4" />
                <span>Protected</span>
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

              {/* Dynamic Payment Form */}
              <div className="p-6">
                {renderPaymentForm()}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <OrderSummary orderData={orderData} />
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && paymentResult && (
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

export default PaymentPage;
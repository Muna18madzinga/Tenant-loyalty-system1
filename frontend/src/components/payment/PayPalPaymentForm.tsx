import React, { useState } from 'react';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { Shield, Mail, User } from 'lucide-react';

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

interface PayPalPaymentFormProps {
  orderData: OrderData;
  onPaymentStart: () => void;
  onPaymentSuccess: (result: any) => void;
  onPaymentError: (error: string) => void;
}

const PayPalPaymentForm: React.FC<PayPalPaymentFormProps> = ({
  orderData,
  onPaymentStart,
  onPaymentSuccess,
  onPaymentError,
}) => {
  const [{ isResolved, isPending }] = usePayPalScriptReducer();
  const [formData, setFormData] = useState({
    email: '',
    name: '',
  });
  const [formValid, setFormValid] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newFormData = { ...formData, [name]: value };
    setFormData(newFormData);

    // Validate form
    const isValid = newFormData.name.trim() !== '' &&
                   /\S+@\S+\.\S+/.test(newFormData.email);
    setFormValid(isValid);
  };

  const createOrder = async () => {
    try {
      onPaymentStart();

      // In a real implementation, you would call your server to create the PayPal order
      // For this demo, we'll return a mock order ID
      return new Promise<string>((resolve) => {
        setTimeout(() => {
          resolve(`ORDER_${Date.now()}`);
        }, 1000);
      });
    } catch (error) {
      onPaymentError('Failed to create PayPal order');
      throw error;
    }
  };

  const onApprove = async (data: any) => {
    try {
      // In a real implementation, you would capture the order on your server
      // For this demo, we'll simulate the capture process
      const captureResult = {
        id: data.orderID,
        status: 'COMPLETED',
        payer: {
          email_address: formData.email,
          name: {
            given_name: formData.name.split(' ')[0],
            surname: formData.name.split(' ').slice(1).join(' '),
          },
        },
        purchase_units: [{
          amount: {
            currency_code: orderData.currency,
            value: orderData.total.toFixed(2),
          },
          payments: {
            captures: [{
              id: `CAPTURE_${Date.now()}`,
              status: 'COMPLETED',
              amount: {
                currency_code: orderData.currency,
                value: orderData.total.toFixed(2),
              },
            }],
          },
        }],
        create_time: new Date().toISOString(),
        update_time: new Date().toISOString(),
      };

      // Transform to match our expected payment result format
      const paymentResult = {
        id: captureResult.id,
        amount: Math.round(orderData.total * 100),
        currency: orderData.currency.toLowerCase(),
        status: 'succeeded',
        payment_method: {
          type: 'paypal',
          paypal: {
            email: captureResult.payer.email_address,
          },
        },
        billing_details: {
          name: formData.name,
          email: formData.email,
        },
        created: Date.now(),
        receipt_url: `https://example.com/receipt/paypal_${captureResult.id}`,
      };

      onPaymentSuccess(paymentResult);
    } catch (error) {
      onPaymentError('Failed to complete PayPal payment');
    }
  };

  const onError = (error: any) => {
    console.error('PayPal payment error:', error);
    onPaymentError('PayPal payment failed. Please try again.');
  };

  const onCancel = () => {
    onPaymentError('PayPal payment was cancelled');
  };

  if (!isResolved) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
          <span className="ml-3 text-gray-600">Loading PayPal...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Contact Information */}
      <div>
        <h3 className="text-md font-medium text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2" />
          Contact Information
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label htmlFor="paypal-name" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              id="paypal-name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="John Doe"
              required
            />
          </div>
          <div>
            <label htmlFor="paypal-email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              id="paypal-email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="john@example.com"
              required
            />
          </div>
        </div>
      </div>

      {/* PayPal Information */}
      <div className="p-4 bg-blue-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <span className="text-white text-sm font-bold">P</span>
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-blue-900 mb-2">Pay with PayPal</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <p>• Secure payment through PayPal's encrypted checkout</p>
              <p>• Pay with your PayPal balance, bank account, or linked card</p>
              <p>• No need to enter card details on this site</p>
              <p>• Eligible for PayPal Purchase Protection</p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Amount Summary */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center text-lg font-semibold">
          <span className="text-gray-900">Total Payment</span>
          <span className="text-gray-900">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: orderData.currency,
            }).format(orderData.total)}
          </span>
        </div>
      </div>

      {/* PayPal Buttons */}
      <div className="space-y-4">
        {formValid ? (
          <div className="paypal-button-container">
            <PayPalButtons
              style={{
                layout: 'vertical',
                color: 'blue',
                shape: 'rect',
                label: 'paypal',
                height: 45,
              }}
              createOrder={createOrder}
              onApprove={onApprove}
              onError={onError}
              onCancel={onCancel}
              forceReRender={[orderData.total, formData]}
            />
          </div>
        ) : (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-sm">
              Please fill in all required fields above to continue with PayPal payment.
            </p>
          </div>
        )}
      </div>

      {/* Security Notice */}
      <div className="p-3 bg-green-50 rounded-lg">
        <div className="flex items-start space-x-2">
          <Shield className="h-5 w-5 text-green-600 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-green-800">PayPal Protection</p>
            <p className="text-green-600">
              Your payment is protected by PayPal's Buyer Protection.
              PayPal keeps your financial information secure - we never see your card details.
            </p>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="text-xs text-gray-500 space-y-1">
        <p>• You'll be redirected to PayPal to complete your payment</p>
        <p>• After payment, you'll return to this site for confirmation</p>
        <p>• PayPal will send you a separate payment confirmation email</p>
      </div>

      {/* PayPal Loading State */}
      {isPending && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full mx-4">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>
              <span className="text-gray-900">Processing with PayPal...</span>
            </div>
            <p className="text-gray-600 text-sm mt-2">
              Please complete the payment in the PayPal window
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayPalPaymentForm;
import React from 'react';

// Local OrderData interface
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
  landlordName?: string;
  propertyReference?: string;
}

interface OrderSummaryProps {
  orderData: OrderData;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({ orderData }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: orderData.currency,
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

      {/* Property/Landlord Info */}
      {(orderData.landlordName || orderData.propertyReference) && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          {orderData.landlordName && (
            <p className="text-sm text-gray-600">
              <span className="font-medium">Landlord:</span> {orderData.landlordName}
            </p>
          )}
          {orderData.propertyReference && (
            <p className="text-sm text-gray-600 mt-1">
              <span className="font-medium">Property:</span> {orderData.propertyReference}
            </p>
          )}
        </div>
      )}

      {/* Order Items */}
      <div className="space-y-3 mb-4">
        {orderData.items.map((item) => (
          <div key={item.id} className="flex justify-between items-start">
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
              {item.description && (
                <p className="text-xs text-gray-500 mt-1">{item.description}</p>
              )}
              {item.quantity > 1 && (
                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
              )}
            </div>
            <div className="text-sm font-medium text-gray-900">
              {formatCurrency(item.amount * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      <hr className="border-gray-200 mb-4" />

      {/* Pricing Breakdown */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal</span>
          <span className="text-gray-900">{formatCurrency(orderData.subtotal)}</span>
        </div>

        {orderData.fees.processing > 0 && (
          <div className="flex justify-between">
            <span className="text-gray-600">Processing Fee</span>
            <span className="text-gray-900">{formatCurrency(orderData.fees.processing)}</span>
          </div>
        )}

        {orderData.fees.service > 0 && (
          <div className="flex justify-between">
            <span className="text-gray-600">Service Fee</span>
            <span className="text-gray-900">{formatCurrency(orderData.fees.service)}</span>
          </div>
        )}
      </div>

      <hr className="border-gray-200 my-4" />

      {/* Total */}
      <div className="flex justify-between items-center">
        <span className="text-lg font-semibold text-gray-900">Total</span>
        <span className="text-lg font-bold text-gray-900">
          {formatCurrency(orderData.total)}
        </span>
      </div>

      {/* Security Notice */}
      <div className="mt-6 p-3 bg-green-50 rounded-lg">
        <div className="flex items-center space-x-2">
          <svg
            className="h-4 w-4 text-green-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
              clipRule="evenodd"
            />
          </svg>
          <div>
            <p className="text-xs font-medium text-green-800">Secure Payment</p>
            <p className="text-xs text-green-600">
              Your payment information is protected with bank-level security.
            </p>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      <div className="mt-4 text-xs text-gray-500 space-y-1">
        <p>• No hidden fees or surprises</p>
        <p>• Full refund if payment fails</p>
        <p>• Email receipt sent instantly</p>
        <p>• 24/7 customer support</p>
      </div>
    </div>
  );
};

export default OrderSummary;
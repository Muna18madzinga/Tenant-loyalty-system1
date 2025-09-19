import React from 'react';
import { Check } from 'lucide-react';

// Local type definition
type PaymentMethod = 'card' | 'mobile_money' | 'paypal' | 'other';

interface PaymentMethodOption {
  id: PaymentMethod;
  name: string;
  description: string;
  icon: React.ReactNode;
  available: boolean;
}

interface PaymentMethodSelectorProps {
  methods: PaymentMethodOption[];
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
}

const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  methods,
  selected,
  onSelect,
}) => {
  return (
    <div className="space-y-3">
      {methods.map((method) => (
        <div
          key={method.id}
          className={`relative rounded-lg border p-4 cursor-pointer transition-all duration-200 ${
            method.available
              ? `hover:shadow-md ${
                  selected === method.id
                    ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`
              : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
          }`}
          onClick={() => method.available && onSelect(method.id)}
        >
          <div className="flex items-center space-x-3">
            {/* Method Icon */}
            <div
              className={`flex-shrink-0 ${
                selected === method.id && method.available
                  ? 'text-blue-600'
                  : method.available
                  ? 'text-gray-600'
                  : 'text-gray-400'
              }`}
            >
              {method.icon}
            </div>

            {/* Method Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h3
                  className={`text-sm font-medium ${
                    method.available ? 'text-gray-900' : 'text-gray-400'
                  }`}
                >
                  {method.name}
                </h3>
                {!method.available && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                    Coming Soon
                  </span>
                )}
              </div>
              <p
                className={`text-sm ${
                  method.available ? 'text-gray-500' : 'text-gray-400'
                }`}
              >
                {method.description}
              </p>
            </div>

            {/* Radio Button / Check */}
            <div className="flex-shrink-0">
              {method.available ? (
                <div
                  className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                    selected === method.id
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}
                >
                  {selected === method.id && (
                    <Check className="h-3 w-3 text-white" />
                  )}
                </div>
              ) : (
                <div className="h-5 w-5 rounded-full border-2 border-gray-200 bg-gray-100" />
              )}
            </div>
          </div>

          {/* Special indicators for specific methods */}
          {method.id === 'card' && selected === method.id && (
            <div className="mt-3 pt-3 border-t border-blue-100">
              <div className="flex items-center space-x-4 text-xs text-blue-600">
                <div className="flex items-center space-x-1">
                  <div className="w-6 h-4 bg-blue-600 rounded-sm flex items-center justify-center">
                    <span className="text-white text-xs font-bold">V</span>
                  </div>
                  <span>Visa</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-6 h-4 bg-red-500 rounded-sm flex items-center justify-center">
                    <span className="text-white text-xs font-bold">M</span>
                  </div>
                  <span>Mastercard</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-6 h-4 bg-blue-700 rounded-sm flex items-center justify-center">
                    <span className="text-white text-xs font-bold">A</span>
                  </div>
                  <span>Amex</span>
                </div>
              </div>
            </div>
          )}

          {method.id === 'mobile_money' && selected === 'mobile_money' && (
            <div className="mt-3 pt-3 border-t border-blue-100">
              <div className="flex items-center space-x-4 text-xs text-blue-600">
                <div className="flex items-center space-x-1">
                  <div className="w-6 h-4 bg-green-500 rounded-sm flex items-center justify-center">
                    <span className="text-white text-xs font-bold">E</span>
                  </div>
                  <span>EcoCash</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-6 h-4 bg-blue-500 rounded-sm flex items-center justify-center">
                    <span className="text-white text-xs font-bold">O</span>
                  </div>
                  <span>OneMoney</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default PaymentMethodSelector;
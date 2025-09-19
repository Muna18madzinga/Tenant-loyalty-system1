import React from 'react';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface PaymentProgressProps {
  step: 'form' | 'processing' | 'success' | 'error';
  message?: string;
}

const PaymentProgress: React.FC<PaymentProgressProps> = ({ step, message }) => {
  const getIcon = () => {
    switch (step) {
      case 'processing':
        return (
          <div className="animate-spin">
            <Loader2 className="h-12 w-12 text-blue-600" />
          </div>
        );
      case 'success':
        return <CheckCircle className="h-12 w-12 text-green-600" />;
      case 'error':
        return <XCircle className="h-12 w-12 text-red-600" />;
      default:
        return null;
    }
  };

  const getTitle = () => {
    switch (step) {
      case 'processing':
        return 'Processing Payment';
      case 'success':
        return 'Payment Successful!';
      case 'error':
        return 'Payment Failed';
      default:
        return '';
    }
  };

  const getDescription = () => {
    switch (step) {
      case 'processing':
        return message || 'Please wait while we process your payment...';
      case 'success':
        return message || 'Your payment has been processed successfully.';
      case 'error':
        return message || 'There was an error processing your payment.';
      default:
        return '';
    }
  };

  const getProgressSteps = () => {
    const steps = [
      { label: 'Payment Details', completed: true },
      { label: 'Processing', completed: step !== 'form', active: step === 'processing' },
      { label: 'Confirmation', completed: step === 'success', active: false },
    ];

    return steps;
  };

  if (step === 'form') {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {getProgressSteps().map((stepItem, index) => (
            <React.Fragment key={stepItem.label}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    stepItem.completed
                      ? 'bg-green-600 text-white'
                      : stepItem.active
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {stepItem.completed ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span className="text-xs text-gray-600 mt-2 text-center">
                  {stepItem.label}
                </span>
              </div>
              {index < getProgressSteps().length - 1 && (
                <div
                  className={`flex-1 h-px mx-4 ${
                    getProgressSteps()[index + 1].completed
                      ? 'bg-green-600'
                      : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="text-center">
        <div className="mb-6 flex justify-center">
          {getIcon()}
        </div>

        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          {getTitle()}
        </h2>

        <p className="text-gray-600 mb-6">
          {getDescription()}
        </p>

        {/* Processing Steps */}
        {step === 'processing' && (
          <div className="space-y-2 text-sm text-gray-500">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-pulse w-2 h-2 bg-blue-600 rounded-full"></div>
              <span>Securing your payment</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-pulse w-2 h-2 bg-blue-600 rounded-full animation-delay-200"></div>
              <span>Verifying transaction</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-pulse w-2 h-2 bg-blue-600 rounded-full animation-delay-400"></div>
              <span>Finalizing payment</span>
            </div>
          </div>
        )}

        {/* Success Actions */}
        {step === 'success' && (
          <div className="space-y-3">
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-green-800 text-sm">
                🎉 Your payment has been processed successfully!
              </p>
            </div>
            <p className="text-xs text-gray-500">
              You will receive a confirmation email shortly.
            </p>
          </div>
        )}

        {/* Error Actions */}
        {step === 'error' && (
          <div className="space-y-4">
            <div className="p-3 bg-red-50 rounded-lg">
              <p className="text-red-800 text-sm">
                We couldn't process your payment. Please try again.
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      {/* Security Notice */}
      <div className="mt-8 pt-6 border-t border-gray-100">
        <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>SSL Secured Transaction</span>
        </div>
      </div>
    </div>
  );
};

export default PaymentProgress;
import React from 'react';
import { X, Download, Mail, CheckCircle, Calendar, CreditCard, Smartphone, User } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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
  landlordName?: string;
  propertyReference?: string;
}

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: OrderData;
  paymentResult: any;
}

const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  orderData,
  paymentResult,
}) => {
  if (!isOpen) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: orderData.currency,
    }).format(amount);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getPaymentMethodIcon = () => {
    const method = paymentResult.payment_method?.type;
    switch (method) {
      case 'card':
        return <CreditCard className="h-5 w-5" />;
      case 'mobile_money':
        return <Smartphone className="h-5 w-5" />;
      case 'paypal':
        return (
          <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center">
            <span className="text-white text-xs font-bold">P</span>
          </div>
        );
      default:
        return <User className="h-5 w-5" />;
    }
  };

  const getPaymentMethodDetails = () => {
    const method = paymentResult.payment_method;
    if (!method) return 'Payment completed';

    switch (method.type) {
      case 'card':
        const brand = method.card?.brand || 'card';
        const last4 = method.card?.last4 || '****';
        return `${brand.charAt(0).toUpperCase() + brand.slice(1)} ending in ${last4}`;
      case 'mobile_money':
        const provider = method.provider || 'Mobile Money';
        return `${provider.charAt(0).toUpperCase() + provider.slice(1)} Wallet`;
      case 'paypal':
        return `PayPal (${method.paypal?.email || 'PayPal Account'})`;
      default:
        return 'Payment completed';
    }
  };

  const downloadPDF = async () => {
    const element = document.getElementById('receipt-content');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF();

      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`receipt-${paymentResult.id}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  const sendReceiptEmail = () => {
    const subject = `Payment Receipt - ${paymentResult.id}`;
    const body = `
Dear Customer,

Thank you for your payment. Here are your transaction details:

Transaction ID: ${paymentResult.id}
Amount: ${formatCurrency(orderData.total)}
Date: ${formatDate(paymentResult.created)}
Payment Method: ${getPaymentMethodDetails()}

Best regards,
Your Payment Team
    `;

    const mailtoLink = `mailto:${paymentResult.billing_details?.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900">Payment Receipt</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Receipt Content */}
        <div id="receipt-content" className="p-6 space-y-6">
          {/* Success Message */}
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
            <h3 className="text-lg font-semibold text-green-900">Payment Successful!</h3>
            <p className="text-green-700">Your payment has been processed successfully.</p>
          </div>

          {/* Transaction Details */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Transaction Details</h4>

            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Transaction ID</span>
                <span className="font-mono text-sm font-medium">{paymentResult.id}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600 flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  Date & Time
                </span>
                <span className="font-medium">{formatDate(paymentResult.created)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600 flex items-center">
                  {getPaymentMethodIcon()}
                  <span className="ml-1">Payment Method</span>
                </span>
                <span className="font-medium">{getPaymentMethodDetails()}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Completed
                </span>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">Order Summary</h4>

            {/* Property/Landlord Info */}
            {(orderData.landlordName || orderData.propertyReference) && (
              <div className="p-3 bg-blue-50 rounded-lg text-sm">
                {orderData.landlordName && (
                  <p><span className="font-medium">Landlord:</span> {orderData.landlordName}</p>
                )}
                {orderData.propertyReference && (
                  <p><span className="font-medium">Property:</span> {orderData.propertyReference}</p>
                )}
              </div>
            )}

            {/* Items */}
            <div className="space-y-2">
              {orderData.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    {item.description && (
                      <p className="text-sm text-gray-500">{item.description}</p>
                    )}
                    {item.quantity > 1 && (
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    )}
                  </div>
                  <span className="font-medium">
                    {formatCurrency(item.amount * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Pricing Breakdown */}
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatCurrency(orderData.subtotal)}</span>
              </div>

              {orderData.fees.processing > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Processing Fee</span>
                  <span>{formatCurrency(orderData.fees.processing)}</span>
                </div>
              )}

              {orderData.fees.service > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Service Fee</span>
                  <span>{formatCurrency(orderData.fees.service)}</span>
                </div>
              )}

              <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                <span>Total Paid</span>
                <span>{formatCurrency(orderData.total)}</span>
              </div>
            </div>
          </div>

          {/* Billing Details */}
          {paymentResult.billing_details && (
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">Billing Information</h4>
              <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                {paymentResult.billing_details.name && (
                  <p><span className="font-medium">Name:</span> {paymentResult.billing_details.name}</p>
                )}
                {paymentResult.billing_details.email && (
                  <p><span className="font-medium">Email:</span> {paymentResult.billing_details.email}</p>
                )}
                {paymentResult.billing_details.phone && (
                  <p><span className="font-medium">Phone:</span> {paymentResult.billing_details.phone}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-gray-200 space-y-4">
          <div className="flex space-x-3">
            <button
              onClick={downloadPDF}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>

            <button
              onClick={sendReceiptEmail}
              className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
            >
              <Mail className="h-4 w-4" />
              <span>Email Receipt</span>
            </button>
          </div>

          <div className="text-center text-xs text-gray-500">
            <p>Keep this receipt for your records</p>
            <p>Transaction processed securely</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
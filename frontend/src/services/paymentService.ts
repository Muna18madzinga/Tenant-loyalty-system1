import { pythonBackendAuthService } from './pythonBackendAuth';

export interface PaymentMethod {
  id: string;
  type: 'visa' | 'mastercard' | 'amex' | 'discover';
  last4: string;
  expiryMonth: number;
  expiryYear: number;
  cardholderName: string;
  isDefault: boolean;
  isActive: boolean;
  networkProcessor?: 'mastercard' | 'visa';
}

export interface PaymentTransaction {
  id: string;
  amount: number;
  currency: string;
  description: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  createdAt: string;
  paymentMethodId: string;
  metadata?: Record<string, any>;
}

export interface BillingSettings {
  autoPay: boolean;
  masterCardNetworkProcessing: boolean;
  paymentNotifications: boolean;
  defaultPaymentMethodId?: string;
}

class PaymentService {
  private baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  /**
   * Get authentication headers
   */
  private getAuthHeaders(): Record<string, string> {
    const token = pythonBackendAuthService.getBackendToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  /**
   * Get all payment methods for the current user
   */
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      // Simulate API call - in production this would be a real API request
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock data for demo
      return [
        {
          id: '1',
          type: 'visa',
          last4: '4242',
          expiryMonth: 12,
          expiryYear: 2027,
          cardholderName: 'John Doe',
          isDefault: true,
          isActive: true,
          networkProcessor: 'mastercard'
        }
      ];
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      throw new Error('Failed to fetch payment methods');
    }
  }

  /**
   * Add a new payment method
   */
  async addPaymentMethod(cardData: {
    cardNumber: string;
    expiryDate: string;
    cvv: string;
    cardholderName: string;
    billingAddress?: string;
  }): Promise<PaymentMethod> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simulate card validation
      if (cardData.cardNumber.length < 16) {
        throw new Error('Invalid card number');
      }
      
      const [month, year] = cardData.expiryDate.split('/');
      
      // Mock successful response
      const newPaymentMethod: PaymentMethod = {
        id: Date.now().toString(),
        type: this.getCardType(cardData.cardNumber),
        last4: cardData.cardNumber.slice(-4),
        expiryMonth: parseInt(month),
        expiryYear: 2000 + parseInt(year),
        cardholderName: cardData.cardholderName,
        isDefault: false,
        isActive: true,
        networkProcessor: 'mastercard'
      };
      
      return newPaymentMethod;
    } catch (error) {
      console.error('Error adding payment method:', error);
      throw error;
    }
  }

  /**
   * Remove a payment method
   */
  async removePaymentMethod(paymentMethodId: string): Promise<void> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log(`Payment method ${paymentMethodId} removed`);
    } catch (error) {
      console.error('Error removing payment method:', error);
      throw new Error('Failed to remove payment method');
    }
  }

  /**
   * Process a payment
   */
  async processPayment(paymentData: {
    amount: number;
    currency: string;
    description: string;
    paymentMethodId: string;
    metadata?: Record<string, any>;
  }): Promise<PaymentTransaction> {
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate random success/failure for demo
      const success = Math.random() > 0.1; // 90% success rate
      
      if (!success) {
        throw new Error('Payment failed - insufficient funds');
      }
      
      const transaction: PaymentTransaction = {
        id: `txn_${Date.now()}`,
        amount: paymentData.amount,
        currency: paymentData.currency,
        description: paymentData.description,
        status: 'completed',
        createdAt: new Date().toISOString(),
        paymentMethodId: paymentData.paymentMethodId,
        metadata: paymentData.metadata
      };
      
      return transaction;
    } catch (error) {
      console.error('Error processing payment:', error);
      throw error;
    }
  }

  /**
   * Get payment history
   */
  async getPaymentHistory(): Promise<PaymentTransaction[]> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock payment history
      return [
        {
          id: 'txn_001',
          amount: 120000, // $1200.00 in cents
          currency: 'USD',
          description: 'Monthly Rent Payment - February 2024',
          status: 'completed',
          createdAt: '2024-02-01T00:00:00Z',
          paymentMethodId: '1'
        },
        {
          id: 'txn_002',
          amount: 120000,
          currency: 'USD',
          description: 'Monthly Rent Payment - January 2024',
          status: 'completed',
          createdAt: '2024-01-01T00:00:00Z',
          paymentMethodId: '1'
        },
        {
          id: 'txn_003',
          amount: 120000,
          currency: 'USD',
          description: 'Monthly Rent Payment - December 2023',
          status: 'completed',
          createdAt: '2023-12-01T00:00:00Z',
          paymentMethodId: '1'
        }
      ];
    } catch (error) {
      console.error('Error fetching payment history:', error);
      throw new Error('Failed to fetch payment history');
    }
  }

  /**
   * Get billing settings
   */
  async getBillingSettings(): Promise<BillingSettings> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      return {
        autoPay: true,
        masterCardNetworkProcessing: true,
        paymentNotifications: true,
        defaultPaymentMethodId: '1'
      };
    } catch (error) {
      console.error('Error fetching billing settings:', error);
      throw new Error('Failed to fetch billing settings');
    }
  }

  /**
   * Update billing settings
   */
  async updateBillingSettings(settings: Partial<BillingSettings>): Promise<BillingSettings> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log('Billing settings updated:', settings);
      
      // Return updated settings
      const currentSettings = await this.getBillingSettings();
      return { ...currentSettings, ...settings };
    } catch (error) {
      console.error('Error updating billing settings:', error);
      throw new Error('Failed to update billing settings');
    }
  }

  /**
   * Validate card number and determine card type
   */
  private getCardType(cardNumber: string): 'visa' | 'mastercard' | 'amex' | 'discover' {
    const num = cardNumber.replace(/\D/g, '');
    
    if (num.startsWith('4')) return 'visa';
    if (num.startsWith('5') || (num.length >= 4 && parseInt(num.substring(0, 4)) >= 2221 && parseInt(num.substring(0, 4)) <= 2720)) return 'mastercard';
    if (num.startsWith('34') || num.startsWith('37')) return 'amex';
    if (num.startsWith('6')) return 'discover';
    
    return 'visa'; // default
  }

  /**
   * Format currency amount from cents to dollars
   */
  formatCurrency(amountInCents: number, currency = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amountInCents / 100);
  }

  /**
   * Setup recurring payment (auto-pay)
   */
  async setupRecurringPayment(data: {
    paymentMethodId: string;
    amount: number;
    interval: 'monthly' | 'quarterly' | 'yearly';
    startDate: string;
  }): Promise<{ id: string; status: string }> {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        id: `recurring_${Date.now()}`,
        status: 'active'
      };
    } catch (error) {
      console.error('Error setting up recurring payment:', error);
      throw new Error('Failed to setup recurring payment');
    }
  }
}

// Export singleton instance
export const paymentService = new PaymentService();
export default paymentService;
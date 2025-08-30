import React from 'react';
import { format } from 'date-fns';
import type { LoyaltyTransaction } from '../../api/loyalty';
import Logo from '/logo.svg?react';

interface TransactionListProps {
  transactions: LoyaltyTransaction[];
  isLoading?: boolean;
  onTransactionClick?: (transaction: LoyaltyTransaction) => void;
  className?: string;
}

const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  isLoading = false,
  onTransactionClick,
  className = '',
}) => {
  // Format date to a readable format
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };

  // Get color based on transaction type
  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'earn':
        return 'text-green-500';
      case 'redeem':
        return 'text-red-500';
      case 'expiry':
        return 'text-yellow-500';
      default:
        return 'text-gray-500';
    }
  };

  // Format points with + or - sign
  const formatPoints = (points: number, type: string) => {
    const sign = type === 'earn' ? '+' : '-';
    return `${sign}${Math.abs(points)}`;
  };

  if (isLoading) {
    return (
      <div className={`animate-pulse ${className}`}>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center justify-between py-4 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-32"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
            <div className="h-4 bg-gray-200 rounded w-16"></div>
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <p className="text-gray-500">No transactions found</p>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          onClick={() => onTransactionClick?.(transaction)}
          className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <div className="flex items-center space-x-4">
            <div className={`flex-shrink-0 ${getTransactionColor(transaction.transaction_type)}`}>
              <Logo className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {transaction.description}
              </p>
              <p className="text-xs text-gray-500">
                {formatDate(transaction.created_at)}
                {transaction.reference_id && ` • ${transaction.reference_id}`}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-sm font-medium ${
              transaction.transaction_type === 'earn' ? 'text-green-600' : 'text-red-600'
            }`}>
              {formatPoints(transaction.points, transaction.transaction_type)}
            </p>
            <p className="text-xs text-gray-500">
              {transaction.transaction_type.charAt(0).toUpperCase() + transaction.transaction_type.slice(1)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TransactionList;

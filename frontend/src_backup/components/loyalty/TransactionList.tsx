import React from 'react';
import { format } from 'date-fns';
import { 
  ArrowUpCircleIcon, 
  ArrowDownCircleIcon, 
  AdjustmentsHorizontalIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface Transaction {
  id: number;
  points: number;
  transaction_type: 'earn' | 'redeem' | 'adjustment' | 'expiry';
  description: string;
  created_at: string;
  reference_id?: string;
}

interface TransactionListProps {
  transactions: Transaction[];
  isLoading?: boolean;
  onTransactionClick?: (transaction: Transaction) => void;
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

  // Get transaction icon based on type
  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earn':
        return <ArrowUpCircleIcon className="h-5 w-5 text-green-500" />;
      case 'redeem':
        return <ArrowDownCircleIcon className="h-5 w-5 text-red-500" />;
      case 'adjustment':
        return <AdjustmentsHorizontalIcon className="h-5 w-5 text-blue-500" />;
      case 'expiry':
        return <ClockIcon className="h-5 w-5 text-amber-500" />;
      default:
        return null;
    }
  };

  // Get transaction type label
  const getTransactionTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  if (isLoading) {
    return (
      <div className={`bg-white shadow overflow-hidden sm:rounded-md ${className}`}>
        <ul role="list" className="divide-y divide-gray-200">
          {[1, 2, 3, 4, 5].map((i) => (
            <li key={i} className="px-4 py-4 animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200"></div>
                <div className="flex-1 min-w-0">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="mt-1 h-3 bg-gray-100 rounded w-1/2"></div>
                </div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions</h3>
        <p className="mt-1 text-sm text-gray-500">
          Your transaction history will appear here once you start earning or redeeming points.
        </p>
      </div>
    );
  }

  return (
    <div className={`bg-white shadow overflow-hidden sm:rounded-md ${className}`}>
      <ul role="list" className="divide-y divide-gray-200">
        {transactions.map((transaction) => (
          <li key={transaction.id}>
            <button
              onClick={() => onTransactionClick?.(transaction)}
              className="block hover:bg-gray-50 w-full text-left"
            >
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      {getTransactionIcon(transaction.transaction_type)}
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">
                        {transaction.description || getTransactionTypeLabel(transaction.transaction_type)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDate(transaction.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="ml-2 flex-shrink-0 flex">
                    <p 
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        transaction.transaction_type === 'earn' 
                          ? 'bg-green-100 text-green-800' 
                          : transaction.transaction_type === 'redeem' 
                            ? 'bg-red-100 text-red-800'
                            : transaction.transaction_type === 'expiry'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {transaction.transaction_type === 'earn' ? '+' : '-'}
                      {Math.abs(transaction.points)} points
                    </p>
                  </div>
                </div>
                {transaction.reference_id && (
                  <div className="mt-2 flex justify-between text-sm text-gray-500">
                    <span>Reference: {transaction.reference_id}</span>
                  </div>
                )}
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TransactionList;

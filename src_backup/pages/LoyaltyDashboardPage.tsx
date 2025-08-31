import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import PointsDisplay from '../components/loyalty/PointsDisplay';
import PointsSummary from '../components/loyalty/PointsSummary';
import TransactionList from '../components/loyalty/TransactionList';
import { loyaltyApi } from '../api/loyalty';
import { useAuth } from '../contexts/AuthContext';

const LoyaltyDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const limit = 10;

  // Fetch loyalty account data
  const {
    data: account,
    isLoading: isLoadingAccount,
    error: accountError,
  } = useQuery(['loyaltyAccount'], () => loyaltyApi.getMyAccount(), {
    enabled: !!user,
  });

  // Fetch points summary
  const {
    data: pointsSummary,
    isLoading: isLoadingSummary,
    error: summaryError,
  } = useQuery(['pointsSummary'], () => loyaltyApi.getPointsSummary(), {
    enabled: !!user,
  });

  // Fetch transactions
  const {
    data: transactionsData,
    isLoading: isLoadingTransactions,
    error: transactionsError,
  } = useQuery(
    ['transactions', page],
    () => loyaltyApi.getMyTransactions({ page, limit }),
    {
      enabled: !!user,
      keepPreviousData: true,
    }
  );

  // Handle transaction click
  const handleTransactionClick = (transaction: any) => {
    // In a real app, you might want to show a modal with transaction details
    console.log('Transaction clicked:', transaction);
  };

  return (
    <div className="py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold text-gray-900">Loyalty Dashboard</h1>
        
        {/* Loading state */}
        {(isLoadingAccount || isLoadingSummary) && (
          <div className="mt-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white overflow-hidden shadow rounded-lg p-6">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error state */}
        {(accountError || summaryError) && (
          <div className="mt-6 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Error loading loyalty data. Please try again later.
                </h3>
              </div>
            </div>
          </div>
        )}

        {/* Main content */}
        {!isLoadingAccount && !isLoadingSummary && account && pointsSummary && (
          <>
            {/* Points Display */}
            <div className="mt-6">
              <PointsDisplay
                points={account.points_balance}
                tier={account.tier}
                pointsToNextTier={account.points_to_next_tier}
              />
            </div>

            {/* Points Summary */}
            <div className="mt-8">
              <PointsSummary
                totalEarned={pointsSummary.total_earned}
                totalRedeemed={pointsSummary.total_redeemed}
                currentBalance={pointsSummary.current_balance}
                pointsExpiringSoon={pointsSummary.points_expiring_soon}
                nextExpiryDate={pointsSummary.next_expiry_date}
              />
            </div>

            {/* Recent Transactions */}
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">Recent Transactions</h2>
                <button
                  type="button"
                  className="text-sm font-medium text-primary-600 hover:text-primary-500"
                  onClick={() => {
                    // In a real app, you might navigate to a full transactions page
                    console.log('View all transactions');
                  }}
                >
                  View all
                </button>
              </div>
              
              <div className="mt-4">
                <TransactionList
                  transactions={transactionsData?.transactions || []}
                  isLoading={isLoadingTransactions}
                  onTransactionClick={handleTransactionClick}
                />
              </div>

              {/* Pagination */}
              {transactionsData && transactionsData.total > limit && (
                <div className="mt-4 flex items-center justify-between">
                  <button
                    onClick={() => setPage((old) => Math.max(old - 1, 1))}
                    disabled={page === 1}
                    className={`px-4 py-2 border border-gray-300 rounded-md text-sm font-medium ${
                      page === 1
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-700">
                    Page {page} of {Math.ceil(transactionsData.total / limit)}
                  </span>
                  <button
                    onClick={() => setPage((old) => old + 1)}
                    disabled={page * limit >= (transactionsData?.total || 0)}
                    className={`px-4 py-2 border border-gray-300 rounded-md text-sm font-medium ${
                      page * limit >= (transactionsData?.total || 0)
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LoyaltyDashboardPage;

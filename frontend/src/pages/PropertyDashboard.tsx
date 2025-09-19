import React, { useState, useEffect } from 'react';
import { propertyService } from '../services/propertyService';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

// Local type definitions
interface PropertyListing {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
    city: string;
    state?: string;
    country: string;
    postalCode?: string;
    neighborhood?: string;
  };
  rentAmount: number;
  currency: string;
  leaseType: string;
  deposit: number;
  utilitiesIncluded?: boolean;
  utilitiesCost?: number;
  features: {
    bedrooms: number;
    bathrooms: number;
    squareFootage?: number;
    furnished?: boolean;
    parking?: boolean;
    petFriendly?: boolean;
    garden?: boolean;
    balcony?: boolean;
    airConditioning?: boolean;
    heating?: boolean;
    internet?: boolean;
    laundry?: boolean;
    gym?: boolean;
    pool?: boolean;
    security?: boolean;
  };
  images: Array<{
    id: string;
    url: string;
    caption?: string;
    isPrimary: boolean;
    uploadedAt: string;
  }>;
  virtualTourUrl?: string;
  ownerId: string;
  ownerName: string;
  contact: {
    name: string;
    email: string;
    phone?: string;
    whatsapp?: string;
    preferredContactMethod: 'email' | 'phone' | 'whatsapp';
    availableHours?: string;
  };
  availableFrom: string;
  availableTo?: string;
  createdAt: string;
  updatedAt: string;
  lastVerified?: string;
  views: number;
  inquiries: number;
  bookings: number;
  rating?: number;
  isVerified: boolean;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verificationDate?: string;
  tags?: string[];
  nearbyAmenities?: string[];
  transportLinks?: string[];
}

interface PropertyInquiry {
  id: string;
  propertyId: string;
  tenantId: string;
  tenantName: string;
  tenantEmail: string;
  tenantPhone?: string;
  message: string;
  requestedViewingDate?: string;
  status: 'pending' | 'sent' | 'viewed' | 'responded' | 'closed';
  createdAt: string;
  respondedAt?: string;
  response?: string;
  propertyTitle?: string;
}

interface PropertyPoints {
  userId: string;
  pointsEarned: number;
  pointsSpent: number;
  totalPoints: number;
  createdAt: string;
  propertyId: string;
}

interface PropertyStats {
  totalListings: number;
  activeListings: number;
  totalViews: number;
  totalInquiries: number;
  totalBookings: number;
  pointsEarned: number;
}

const PropertyDashboard: React.FC = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [inquiries, setInquiries] = useState<PropertyInquiry[]>([]);
  const [stats, setStats] = useState<PropertyStats>({
    totalListings: 0,
    activeListings: 0,
    totalViews: 0,
    totalInquiries: 0,
    totalBookings: 0,
    pointsEarned: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'properties' | 'inquiries' | 'points'>('overview');

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load owner's properties
      const ownerProperties = await propertyService.getPropertiesByOwner(user?.id || '');
      setProperties(ownerProperties);

      // Load inquiries for owner's properties
      const propertyInquiries = await propertyService.getInquiriesForOwner(user?.id || '');
      setInquiries(propertyInquiries);

      // Calculate stats
      const activeProps = ownerProperties.filter(p => p.status === 'active');
      const totalViews = ownerProperties.reduce((sum, p) => sum + p.views, 0);
      const totalInquiries = ownerProperties.reduce((sum, p) => sum + p.inquiries, 0);
      const totalBookings = ownerProperties.reduce((sum, p) => sum + p.bookings, 0);

      // Get points earned from property activities
      const pointsData = await propertyService.getUserPropertyPoints(user?.id || '');
      const totalPoints = pointsData.reduce((sum, p) => sum + p.pointsEarned, 0);

      setStats({
        totalListings: ownerProperties.length,
        activeListings: activeProps.length,
        totalViews,
        totalInquiries,
        totalBookings,
        pointsEarned: totalPoints
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (propertyId: string, newStatus: 'active' | 'inactive' | 'rented') => {
    try {
      await propertyService.updatePropertyStatus(propertyId, newStatus);
      toast.success('Property status updated successfully');
      loadDashboardData();
    } catch (error) {
      console.error('Error updating property status:', error);
      toast.error('Failed to update property status');
    }
  };

  const handleInquiryResponse = async (inquiryId: string, response: string) => {
    try {
      await propertyService.respondToInquiry(inquiryId, response);
      toast.success('Response sent successfully');
      loadDashboardData();
    } catch (error) {
      console.error('Error responding to inquiry:', error);
      toast.error('Failed to send response');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Property Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your property listings and track performance</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Listings</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalListings}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.activeListings}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Views</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalViews}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Inquiries</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalInquiries}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Bookings</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalBookings}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Points Earned</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.pointsEarned}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Overview', icon: '📊' },
                { id: 'properties', name: 'My Properties', icon: '🏠' },
                { id: 'inquiries', name: 'Inquiries', icon: '💬' },
                { id: 'points', name: 'Points History', icon: '⭐' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-blue-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4">🎯 Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      onClick={() => window.location.href = '/list-property'}
                      className="bg-blue-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                    >
                      ➕ Add New Property
                    </button>
                    <button
                      onClick={() => setActiveTab('inquiries')}
                      className="bg-yellow-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-yellow-700 transition-colors"
                    >
                      💬 View Inquiries ({inquiries.filter(i => i.status === 'pending').length})
                    </button>
                    <button
                      onClick={() => setActiveTab('points')}
                      className="bg-green-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
                    >
                      ⭐ Points: {stats.pointsEarned}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Performance Overview</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Average Views per Property:</span>
                        <span className="font-semibold">{stats.totalListings > 0 ? Math.round(stats.totalViews / stats.totalListings) : 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Inquiry Rate:</span>
                        <span className="font-semibold">{stats.totalViews > 0 ? Math.round((stats.totalInquiries / stats.totalViews) * 100) : 0}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Booking Rate:</span>
                        <span className="font-semibold">{stats.totalInquiries > 0 ? Math.round((stats.totalBookings / stats.totalInquiries) * 100) : 0}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">🏆 Recent Achievements</h3>
                    <div className="space-y-3">
                      {stats.totalListings >= 5 && (
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">🌟</span>
                          <span className="text-sm text-gray-600">Active Landlord - 5+ properties listed</span>
                        </div>
                      )}
                      {stats.totalViews >= 100 && (
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">👀</span>
                          <span className="text-sm text-gray-600">Popular Listings - 100+ total views</span>
                        </div>
                      )}
                      {stats.totalBookings >= 3 && (
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">🎯</span>
                          <span className="text-sm text-gray-600">Successful Host - 3+ bookings</span>
                        </div>
                      )}
                      {stats.pointsEarned >= 500 && (
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">💎</span>
                          <span className="text-sm text-gray-600">Points Master - 500+ points earned</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'properties' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">My Properties</h3>
                  <button
                    onClick={() => window.location.href = '/list-property'}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    ➕ Add Property
                  </button>
                </div>

                <div className="grid gap-6">
                  {properties.map((property) => (
                    <div key={property.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">{property.title}</h4>
                          <p className="text-gray-600">{property.location.address}</p>
                          <p className="text-blue-600 font-semibold text-lg">${property.rentAmount}/month</p>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            property.status === 'active' ? 'bg-green-100 text-green-800' :
                            property.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {property.status}
                          </span>
                          <select
                            value={property.status}
                            onChange={(e) => handleStatusChange(property.id, e.target.value as any)}
                            className="text-sm border border-gray-300 rounded px-2 py-1"
                          >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="rented">Rented</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="text-center p-3 bg-white rounded">
                          <div className="text-2xl font-bold text-blue-600">{property.views}</div>
                          <div className="text-gray-600">Views</div>
                        </div>
                        <div className="text-center p-3 bg-white rounded">
                          <div className="text-2xl font-bold text-yellow-600">{property.inquiries}</div>
                          <div className="text-gray-600">Inquiries</div>
                        </div>
                        <div className="text-center p-3 bg-white rounded">
                          <div className="text-2xl font-bold text-green-600">{property.bookings}</div>
                          <div className="text-gray-600">Bookings</div>
                        </div>
                      </div>

                      <div className="mt-4 flex space-x-3">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          📝 Edit Property
                        </button>
                        <button className="text-green-600 hover:text-green-800 text-sm font-medium">
                          📊 View Analytics
                        </button>
                        <button className="text-purple-600 hover:text-purple-800 text-sm font-medium">
                          📷 Update Photos
                        </button>
                      </div>
                    </div>
                  ))}

                  {properties.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-6xl mb-4">🏠</div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No properties listed yet</h3>
                      <p className="text-gray-600 mb-4">Start earning points by listing your first property!</p>
                      <button
                        onClick={() => window.location.href = '/list-property'}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                      >
                        List Your First Property
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'inquiries' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Inquiries</h3>

                <div className="space-y-4">
                  {inquiries.map((inquiry) => (
                    <div key={inquiry.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-semibold text-gray-900">{inquiry.tenantName}</h4>
                          <p className="text-sm text-gray-600">{inquiry.tenantEmail}</p>
                          <p className="text-sm text-blue-600">Property: {inquiry.propertyTitle}</p>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            inquiry.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            inquiry.status === 'responded' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {inquiry.status}
                          </span>
                          <span className="text-xs text-gray-500 mt-1">
                            {new Date(inquiry.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm text-gray-700 bg-white p-3 rounded border">
                          {inquiry.message}
                        </p>
                      </div>

                      {inquiry.status === 'pending' && (
                        <div className="space-y-3">
                          <textarea
                            placeholder="Type your response..."
                            className="w-full p-3 border border-gray-300 rounded-lg text-sm"
                            rows={3}
                            id={`response-${inquiry.id}`}
                          />
                          <div className="flex space-x-3">
                            <button
                              onClick={() => {
                                const response = (document.getElementById(`response-${inquiry.id}`) as HTMLTextAreaElement)?.value;
                                if (response) {
                                  handleInquiryResponse(inquiry.id, response);
                                }
                              }}
                              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                            >
                              📤 Send Response
                            </button>
                            <button className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
                              📅 Schedule Viewing
                            </button>
                          </div>
                        </div>
                      )}

                      {inquiry.response && (
                        <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
                          <p className="text-sm text-gray-700">
                            <strong>Your Response:</strong> {inquiry.response}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}

                  {inquiries.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-6xl mb-4">💬</div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No inquiries yet</h3>
                      <p className="text-gray-600">Inquiries from potential tenants will appear here.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'points' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">Points History</h3>
                  <div className="bg-blue-100 px-4 py-2 rounded-lg">
                    <span className="text-blue-800 font-semibold">Total: {stats.pointsEarned} points</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
                  <h4 className="text-xl font-semibold mb-2">🏆 Property Owner Rewards</h4>
                  <p className="text-blue-100 mb-4">Earn points for every property activity and redeem for rewards!</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold">+50</div>
                      <div className="text-blue-200">Property Listed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">+25</div>
                      <div className="text-blue-200">Verified Listing</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">+10</div>
                      <div className="text-blue-200">Per Inquiry</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">+100</div>
                      <div className="text-blue-200">Successful Match</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Mock points history - in real app this would come from API */}
                  {[
                    { action: 'Property Listed', points: 50, date: '2024-01-15', description: 'Listed "Modern Downtown Apartment"' },
                    { action: 'Inquiry Received', points: 10, date: '2024-01-14', description: 'Inquiry for Studio Apartment' },
                    { action: 'Successful Match', points: 100, date: '2024-01-10', description: 'Tenant matched for 2BR House' },
                    { action: 'Listing Verified', points: 25, date: '2024-01-08', description: 'Downtown Condo verified' },
                  ].map((item, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200 flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-gray-900">{item.action}</div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                        <div className="text-xs text-gray-500">{item.date}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-green-600">+{item.points}</div>
                        <div className="text-xs text-gray-500">points</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
                  <h4 className="font-semibold text-yellow-800 mb-2">🎁 Redeem Your Points</h4>
                  <p className="text-yellow-700 text-sm mb-4">Use your points for premium features and rewards!</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded p-4 border">
                      <div className="font-semibold">Featured Listing</div>
                      <div className="text-sm text-gray-600">Boost your property visibility</div>
                      <div className="text-blue-600 font-semibold">200 points</div>
                    </div>
                    <div className="bg-white rounded p-4 border">
                      <div className="font-semibold">Priority Support</div>
                      <div className="text-sm text-gray-600">24/7 priority customer support</div>
                      <div className="text-blue-600 font-semibold">500 points</div>
                    </div>
                    <div className="bg-white rounded p-4 border">
                      <div className="font-semibold">Analytics Pro</div>
                      <div className="text-sm text-gray-600">Advanced property analytics</div>
                      <div className="text-blue-600 font-semibold">300 points</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDashboard;
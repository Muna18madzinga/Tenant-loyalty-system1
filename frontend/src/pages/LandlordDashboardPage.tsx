import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  HomeIcon,
  UsersIcon,
  BanknotesIcon,
  ChartBarIcon,
  PlusIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  StarIcon,
  MapPinIcon,
  CalendarIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { LocationDisplay } from '../components/location/LocationDisplay';
import { locationService } from '../services/locationService';
import { useLocation } from '../hooks/useLocation';

interface Property {
  id: number;
  name: string;
  address: string;
  type: 'apartment' | 'house' | 'condo';
  units: number;
  occupiedUnits: number;
  monthlyRent: number;
  totalMonthlyIncome: number;
  status: 'active' | 'maintenance' | 'vacant';
  image?: string;
  tenants: Tenant[];
  location: {
    latitude: number;
    longitude: number;
    city: string;
    state: string;
    zipCode: string;
    neighborhood?: string;
  };
}

interface Tenant {
  id: number;
  name: string;
  email: string;
  unit: string;
  rentAmount: number;
  leaseStart: string;
  leaseEnd: string;
  status: 'active' | 'late' | 'notice';
  loyaltyPoints: number;
  paymentHistory: PaymentRecord[];
}

interface PaymentRecord {
  id: number;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'late';
  method: string;
}

const LandlordDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { location: userLocation } = useLocation();
  const [activeTab, setActiveTab] = useState<'overview' | 'properties' | 'tenants' | 'payments' | 'loyalty'>('overview');
  const [nearbyProperties, setNearbyProperties] = useState<Property[]>([]);

  // Mock landlord data
  const [landlordStats] = useState({
    totalProperties: 5,
    totalUnits: 24,
    occupiedUnits: 21,
    monthlyRevenue: 42000,
    occupancyRate: 87.5,
    avgRent: 1800,
    totalTenants: 21,
    loyaltyParticipants: 18
  });

  const [properties] = useState<Property[]>([
    {
      id: 1,
      name: 'Sunset Apartments',
      address: '123 Samora Machel Avenue, Harare, Zimbabwe',
      type: 'apartment',
      units: 8,
      occupiedUnits: 7,
      monthlyRent: 2000,
      totalMonthlyIncome: 14000,
      status: 'active',
      location: {
        latitude: 34.0522,
        longitude: -118.2437,
        city: 'Harare',
        state: 'Harare Province',
        zipCode: '90028',
        neighborhood: 'Hollywood'
      },
      tenants: [
        {
          id: 1,
          name: 'John Smith',
          email: 'john@example.com',
          unit: 'A1',
          rentAmount: 2000,
          leaseStart: '2024-01-01',
          leaseEnd: '2024-12-31',
          status: 'active',
          loyaltyPoints: 1250,
          paymentHistory: [
            { id: 1, amount: 2000, date: '2024-01-01', status: 'paid', method: 'Bank Transfer' },
            { id: 2, amount: 2000, date: '2024-02-01', status: 'paid', method: 'Credit Card' },
          ]
        }
      ]
    },
    {
      id: 2,
      name: 'Oak Street Houses',
      address: '456 Oak Street, Portland, OR',
      type: 'house',
      units: 3,
      occupiedUnits: 3,
      monthlyRent: 2500,
      totalMonthlyIncome: 7500,
      status: 'active',
      location: {
        latitude: 45.5152,
        longitude: -122.6784,
        city: 'Portland',
        state: 'OR',
        zipCode: '97205',
        neighborhood: 'Northwest District'
      },
      tenants: []
    },
    {
      id: 3,
      name: 'Downtown Condos',
      address: '789 Main St, Seattle, WA',
      type: 'condo',
      units: 6,
      occupiedUnits: 5,
      monthlyRent: 1800,
      totalMonthlyIncome: 9000,
      status: 'active',
      location: {
        latitude: 47.6062,
        longitude: -122.3321,
        city: 'Seattle',
        state: 'WA',
        zipCode: '98101',
        neighborhood: 'Downtown'
      },
      tenants: []
    },
    {
      id: 4,
      name: 'Riverside Complex',
      address: '321 Robert Mugabe Way, Bulawayo, Zimbabwe',
      type: 'apartment',
      units: 4,
      occupiedUnits: 4,
      monthlyRent: 1600,
      totalMonthlyIncome: 6400,
      status: 'maintenance',
      location: {
        latitude: 30.2672,
        longitude: -97.7431,
        city: 'Bulawayo',
        state: 'Bulawayo Province',
        zipCode: '263',
        neighborhood: 'East Bulawayo'
      },
      tenants: []
    },
    {
      id: 5,
      name: 'Garden View Apartments',
      address: '654 Garden Ave, Denver, CO',
      type: 'apartment',
      units: 3,
      occupiedUnits: 2,
      monthlyRent: 1700,
      totalMonthlyIncome: 3400,
      status: 'vacant',
      location: {
        latitude: 39.7392,
        longitude: -104.9903,
        city: 'Denver',
        state: 'CO',
        zipCode: '80202',
        neighborhood: 'Capitol Hill'
      },
      tenants: []
    }
  ]);

  // Calculate distances from user location to properties
  const getPropertyDistance = (property: Property): number | null => {
    if (!userLocation) return null;
    return locationService.calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      property.location.latitude,
      property.location.longitude
    );
  };

  // Sort properties by distance from user
  const propertiesByDistance = [...properties].sort((a, b) => {
    const distanceA = getPropertyDistance(a);
    const distanceB = getPropertyDistance(b);
    if (!distanceA && !distanceB) return 0;
    if (!distanceA) return 1;
    if (!distanceB) return -1;
    return distanceA - distanceB;
  });

  const getPropertyStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50 border-green-200';
      case 'maintenance': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'vacant': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTenantStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50 border-green-200';
      case 'late': return 'text-red-600 bg-red-50 border-red-200';
      case 'notice': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between animate-fade-in">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Property Management</h1>
              <p className="text-gray-600">Manage your properties, tenants, and loyalty program</p>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-3">
              <Badge className="px-4 py-2 text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200">
                <BuildingOfficeIcon className="h-4 w-4 mr-2" />
                {landlordStats.totalProperties} Properties
              </Badge>
              <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Property
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-gray-200 bg-white">
          <nav className="-mb-px flex space-x-8">
            {[
              { key: 'overview', label: 'Overview', icon: ChartBarIcon },
              { key: 'properties', label: 'Properties', icon: HomeIcon },
              { key: 'tenants', label: 'Tenants', icon: UsersIcon },
              { key: 'payments', label: 'Payments', icon: BanknotesIcon },
              { key: 'loyalty', label: 'Loyalty Program', icon: StarIcon }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="animate-scale-in" style={{ animationDelay: '200ms' }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Monthly Revenue</p>
                      <p className="text-3xl font-bold text-gray-900">
                        <AnimatedCounter 
                          end={landlordStats.monthlyRevenue} 
                          duration={2000}
                          prefix="$"
                          className="text-3xl font-bold text-gray-900"
                        />
                      </p>
                      <p className="text-sm text-green-600 font-medium mt-1">+8.2% from last month</p>
                    </div>
                    <div className="p-3 rounded-full bg-green-50">
                      <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="animate-scale-in" style={{ animationDelay: '300ms' }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Occupancy Rate</p>
                      <p className="text-3xl font-bold text-gray-900">{landlordStats.occupancyRate}%</p>
                      <p className="text-sm text-gray-500 mt-1">{landlordStats.occupiedUnits}/{landlordStats.totalUnits} units</p>
                    </div>
                    <div className="p-3 rounded-full bg-blue-50">
                      <HomeIcon className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="animate-scale-in" style={{ animationDelay: '400ms' }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Total Tenants</p>
                      <p className="text-3xl font-bold text-gray-900">{landlordStats.totalTenants}</p>
                      <p className="text-sm text-purple-600 font-medium mt-1">{landlordStats.loyaltyParticipants} in loyalty program</p>
                    </div>
                    <div className="p-3 rounded-full bg-purple-50">
                      <UserGroupIcon className="h-8 w-8 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="animate-scale-in" style={{ animationDelay: '500ms' }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Average Rent</p>
                      <p className="text-3xl font-bold text-gray-900">${landlordStats.avgRent}</p>
                      <p className="text-sm text-gray-500 mt-1">Per unit</p>
                    </div>
                    <div className="p-3 rounded-full bg-orange-50">
                      <BanknotesIcon className="h-8 w-8 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="animate-slide-in-from-left" style={{ animationDelay: '600ms' }}>
                <CardHeader>
                  <CardTitle>Recent Property Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { action: 'Rent payment received', property: 'Sunset Apartments #A1', amount: '$2,000', time: '2 hours ago', type: 'payment' },
                      { action: 'Maintenance request', property: 'Oak Street Houses #B2', amount: null, time: '4 hours ago', type: 'maintenance' },
                      { action: 'New tenant inquiry', property: 'Downtown Condos', amount: null, time: '1 day ago', type: 'inquiry' },
                      { action: 'Lease renewal', property: 'Riverside Complex #C3', amount: '$1,600', time: '2 days ago', type: 'lease' }
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-full ${
                            activity.type === 'payment' ? 'bg-green-100' :
                            activity.type === 'maintenance' ? 'bg-orange-100' :
                            activity.type === 'inquiry' ? 'bg-blue-100' : 'bg-purple-100'
                          }`}>
                            {activity.type === 'payment' && <CurrencyDollarIcon className="h-4 w-4 text-green-600" />}
                            {activity.type === 'maintenance' && <ExclamationTriangleIcon className="h-4 w-4 text-orange-600" />}
                            {activity.type === 'inquiry' && <UsersIcon className="h-4 w-4 text-blue-600" />}
                            {activity.type === 'lease' && <CheckCircleIcon className="h-4 w-4 text-purple-600" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                            <p className="text-xs text-gray-500">{activity.property}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          {activity.amount && (
                            <p className="text-sm font-semibold text-gray-900">{activity.amount}</p>
                          )}
                          <p className="text-xs text-gray-500">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="animate-slide-in-from-right" style={{ animationDelay: '700ms' }}>
                <CardHeader>
                  <CardTitle>Property Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {properties.slice(0, 4).map((property) => (
                      <div key={property.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{property.name}</p>
                          <p className="text-sm text-gray-500">{property.occupiedUnits}/{property.units} units occupied</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">{formatCurrency(property.totalMonthlyIncome)}</p>
                          <div className="text-right mt-1">
                            <Badge className={`text-xs border ${getPropertyStatusColor(property.status)}`}>
                              {property.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'properties' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">My Properties</h2>
              <Button>
                <PlusIcon className="h-4 w-4 mr-2" />
                Add New Property
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {propertiesByDistance.map((property) => {
                const distance = getPropertyDistance(property);
                return (
                <Card key={property.id} className="animate-scale-in hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{property.name}</h3>
                        <div className="flex items-center text-sm text-gray-500 mb-1">
                          <MapPinIcon className="h-4 w-4 mr-1" />
                          {property.address}
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                          <div className="flex items-center">
                            <BuildingOfficeIcon className="h-4 w-4 mr-1" />
                            {property.units} units • {property.type}
                          </div>
                          {distance && (
                            <span className="text-blue-600 font-medium">
                              {distance.toFixed(1)} km away
                            </span>
                          )}
                        </div>
                        {property.location.neighborhood && (
                          <div className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full inline-block mb-2">
                            {property.location.neighborhood}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Occupancy</span>
                        <span className="text-sm font-medium">{property.occupiedUnits}/{property.units} units</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Monthly Income</span>
                        <span className="text-sm font-semibold text-green-600">{formatCurrency(property.totalMonthlyIncome)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Status</span>
                        <Badge className={`text-xs border ${getPropertyStatusColor(property.status)}`}>
                          {property.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex space-x-2 mt-4">
                      <Button size="sm" variant="outline" className="flex-1">
                        <EyeIcon className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <PencilIcon className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'tenants' && (
          <Card>
            <CardHeader>
              <CardTitle>Tenant Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <UsersIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Tenant Management</h3>
                <p className="text-gray-500 mb-6">Detailed tenant profiles, lease management, and communication tools coming soon.</p>
                <Button>
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Add New Tenant
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'payments' && (
          <Card>
            <CardHeader>
              <CardTitle>Payment Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <BanknotesIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Payment Processing</h3>
                <p className="text-gray-500 mb-6">Track rent payments, late fees, and automate payment reminders.</p>
                <Button>
                  View Payment History
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'loyalty' && (
          <Card>
            <CardHeader>
              <CardTitle>Loyalty Program Management</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <StarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Tenant Loyalty System</h3>
                <p className="text-gray-500 mb-6">Reward your tenants for timely payments, lease renewals, and referrals.</p>
                <div className="flex justify-center space-x-4">
                  <Button>
                    Configure Rewards
                  </Button>
                  <Button variant="outline">
                    View Analytics
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default LandlordDashboardPage;
import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, NavLink } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationCenter } from './components/ui/NotificationCenter';
import PrivateRoute from './components/auth/PrivateRoute';
import RoleDashboardRouter from './components/RoleDashboardRouter';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LandlordDashboardPage from './pages/LandlordDashboardPage';
import LoyaltyDashboardPage from './pages/LoyaltyDashboardPage';
import ProfilePage from './pages/ProfilePage';
import ReferralPage from './pages/ReferralPage';
import ChallengesPage from './pages/ChallengesPage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDashboard from './pages/PropertyDashboard';
import PropertyListingContainer from './components/property/PropertyListingContainer';
import NotFoundPage from './pages/NotFoundPage';
import './index.css';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Navigation component
const Navigation = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Link to="/" className="flex items-center space-x-2 group">
                <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <span className="text-white font-bold text-sm">S</span>
                </div>
                <span className="text-xl font-bold text-gray-900 hidden sm:block group-hover:text-blue-600 transition-colors duration-200">
                  Stamp
                </span>
              </Link>
            </div>
            <div className="hidden md:ml-8 md:flex md:space-x-8">
              <NavLink
                to="/dashboard"
                className={({ isActive }: { isActive: boolean }) => 
                  `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
              >
                Dashboard
              </NavLink>
              
              {/* Tenant-only navigation */}
              {user?.role === 'tenant' && (
                <>
                  <NavLink
                    to="/properties"
                    className={({ isActive }: { isActive: boolean }) =>
                      `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                  >
                    Find Properties
                  </NavLink>
                  <NavLink
                    to="/loyalty"
                    className={({ isActive }: { isActive: boolean }) =>
                      `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                    end
                  >
                    My Rewards
                  </NavLink>
                  <NavLink
                    to="/referrals"
                    className={({ isActive }: { isActive: boolean }) =>
                      `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                  >
                    Referrals
                  </NavLink>
                  <NavLink
                    to="/challenges"
                    className={({ isActive }: { isActive: boolean }) =>
                      `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                  >
                    Challenges
                  </NavLink>
                </>
              )}
              
              {/* Landlord-only navigation */}
              {user?.role === 'landlord' && (
                <>
                  <NavLink
                    to="/properties"
                    className={({ isActive }: { isActive: boolean }) =>
                      `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                  >
                    Find Properties
                  </NavLink>
                  <NavLink
                    to="/property-dashboard"
                    className={({ isActive }: { isActive: boolean }) =>
                      `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                  >
                    My Properties
                  </NavLink>
                  <NavLink
                    to="/tenants"
                    className={({ isActive }: { isActive: boolean }) =>
                      `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                  >
                    Tenants
                  </NavLink>
                </>
              )}
              
              {/* Universal navigation */}
              <NavLink
                to="/profile"
                className={({ isActive }: { isActive: boolean }) => 
                  `inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:scale-105 ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
              >
                Profile
              </NavLink>
            </div>
          </div>
          
          <div className="hidden md:flex md:items-center md:space-x-4">
            {user && <NotificationCenter />}
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/profile" className="flex items-center space-x-3 hover:bg-gray-50 px-2 py-1 rounded-md transition-colors">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-700 font-medium text-sm">
                      {user.email?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {user.email}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="text-sm font-medium text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex space-x-3">
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {user && <NotificationCenter />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors"
            >
              <span className="sr-only">Open main menu</span>
              {mobileMenuOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-1">
              <NavLink
                to="/dashboard"
                className={({ isActive }: { isActive: boolean }) => 
                  `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </NavLink>
              
              {/* Tenant-only mobile navigation */}
              {user?.role === 'tenant' && (
                <>
                  <NavLink
                    to="/properties"
                    className={({ isActive }: { isActive: boolean }) =>
                      `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Find Properties
                  </NavLink>
                  <NavLink
                    to="/loyalty"
                    className={({ isActive }: { isActive: boolean }) =>
                      `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                    end
                  >
                    My Rewards
                  </NavLink>
                  <NavLink
                    to="/referrals"
                    className={({ isActive }: { isActive: boolean }) => 
                      `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                        isActive 
                          ? 'bg-blue-50 text-blue-700' 
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Referrals
                  </NavLink>
                  <NavLink
                    to="/challenges"
                    className={({ isActive }: { isActive: boolean }) => 
                      `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                        isActive 
                          ? 'bg-blue-50 text-blue-700' 
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Challenges
                  </NavLink>
                </>
              )}
              
              {/* Landlord-only mobile navigation */}
              {user?.role === 'landlord' && (
                <>
                  <NavLink
                    to="/properties"
                    className={({ isActive }: { isActive: boolean }) =>
                      `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Find Properties
                  </NavLink>
                  <NavLink
                    to="/property-dashboard"
                    className={({ isActive }: { isActive: boolean }) =>
                      `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    My Properties
                  </NavLink>
                  <NavLink
                    to="/tenants"
                    className={({ isActive }: { isActive: boolean }) =>
                      `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }`
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Tenants
                  </NavLink>
                </>
              )}
              
              {/* Universal mobile navigation */}
              <NavLink
                to="/profile"
                className={({ isActive }: { isActive: boolean }) => 
                  `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                Profile
              </NavLink>
            </div>
            
            {user ? (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <Link 
                  to="/profile"
                  className="flex items-center px-3 py-2 hover:bg-gray-50 transition-colors rounded-md"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-700 font-medium">
                      {user.email?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-base font-medium text-gray-800">{user.email}</p>
                    <p className="text-sm text-gray-500">View profile</p>
                  </div>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-1">
                <Link
                  to="/login"
                  className="block px-3 py-2 text-base font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="block px-3 py-2 text-base font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <div className="min-h-screen bg-gray-50">
            <Navigation />
            <main>
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                {/* Protected routes */}
                <Route
                  path="/dashboard"
                  element={
                    <PrivateRoute>
                      <RoleDashboardRouter />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/loyalty"
                  element={
                    <PrivateRoute allowedRoles={['tenant']}>
                      <LoyaltyDashboardPage />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/profile"
                  element={
                    <PrivateRoute>
                      <ProfilePage />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/referrals"
                  element={
                    <PrivateRoute allowedRoles={['tenant']}>
                      <ReferralPage />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/challenges"
                  element={
                    <PrivateRoute allowedRoles={['tenant']}>
                      <ChallengesPage />
                    </PrivateRoute>
                  }
                />
                
                {/* Properties route - accessible to both tenants and landlords */}
                <Route
                  path="/properties"
                  element={
                    <PrivateRoute>
                      <PropertiesPage />
                    </PrivateRoute>
                  }
                />

                {/* Property Dashboard - landlords only */}
                <Route
                  path="/property-dashboard"
                  element={
                    <PrivateRoute allowedRoles={['landlord']}>
                      <PropertyDashboard />
                    </PrivateRoute>
                  }
                />

                {/* List Property - landlords only */}
                <Route
                  path="/list-property"
                  element={
                    <PrivateRoute allowedRoles={['landlord']}>
                      <PropertyListingContainer
                        onComplete={() => window.location.href = '/property-dashboard'}
                        onCancel={() => window.location.href = '/property-dashboard'}
                      />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/tenants"
                  element={
                    <PrivateRoute allowedRoles={['landlord', 'admin']}>
                      <LandlordDashboardPage />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/admin/*"
                  element={
                    <PrivateRoute allowedRoles={['admin']}>
                      <div className="p-6">
                        <h1 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
                        <p className="mt-2 text-gray-600">Admin features coming soon</p>
                      </div>
                    </PrivateRoute>
                  }
                />
                
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                
                {/* 404 - Not Found */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
          </div>
        </Router>
        
        {/* Enable React Query DevTools in development */}
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

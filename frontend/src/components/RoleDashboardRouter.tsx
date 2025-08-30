import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import TenantDashboardPage from '../pages/TenantDashboardPage';
import LandlordDashboardPage from '../pages/LandlordDashboardPage';

const RoleDashboardRouter: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return null; // This should be handled by PrivateRoute, but just in case
  }

  switch (user.role) {
    case 'landlord':
      return <LandlordDashboardPage />;
    case 'tenant':
      return <TenantDashboardPage />;
    case 'admin':
      return <LandlordDashboardPage />; // For now, admins see landlord view
    default:
      return <TenantDashboardPage />;
  }
};

export default RoleDashboardRouter;
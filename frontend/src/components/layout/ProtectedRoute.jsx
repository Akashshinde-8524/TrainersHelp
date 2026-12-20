import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../common/LoadingSpinner';

export function ProtectedRoute({ allowedRoles, redirectTo }) {
  const { isAuthenticated, loading, role } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    const defaultLogin =
      redirectTo ||
      (allowedRoles?.length === 1 && allowedRoles[0] === 'TRAINER'
        ? '/trainer/login'
        : allowedRoles?.length === 1 && allowedRoles[0] === 'CLIENT'
        ? '/client/login'
        : '/login');
    return <Navigate to={defaultLogin} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect to correct dashboard based on actual role
    if (role === 'TRAINER') {
      return <Navigate to="/trainer/dashboard" replace />;
    } else if (role === 'CLIENT') {
      return <Navigate to="/client/dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

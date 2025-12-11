import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, isAuthenticated, isAuthInitialized, isLoading } = useAuthContext();

  // While auth status is being determined (initial token/refresh check), avoid redirecting
  if (!isAuthInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-transparent text-slate-700 flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-20 w-20 items-center justify-center">
            <div className="h-20 w-20 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500" />
          </div>
          {/* <div className="text-center">
            <p className="text-sm font-medium text-slate-100">Securing your session…</p>
            <p className="text-xs text-slate-400">Verifying authentication and MFA status.</p>
          </div> */}
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect admin users to admin panel
  if (user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
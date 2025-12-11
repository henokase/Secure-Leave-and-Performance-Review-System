import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

interface PublicRouteProps {
  children: React.ReactNode;
}

const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated, isAuthInitialized, isLoading } = useAuthContext();

  if (!isAuthInitialized || isLoading) {
    return (
      <div className="min-h-screen bg-transparent text-slate-700 flex items-center justify-center px-4">
        <div className="flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center">
            <div className="h-20 w-20 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500" />
          </div>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default PublicRoute;

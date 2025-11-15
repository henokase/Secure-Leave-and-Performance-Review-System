import React from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, isAuthenticated, logout } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const authPaths = ['/login', '/register', '/mfa-login', '/mfa-setup'];
  const isAuthPage = authPaths.includes(location.pathname);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {!isAuthPage && (
        <header className="bg-white shadow-sm py-6 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Secure Leave and Performance Review System</h1>
            <nav>
              <ul className="flex space-x-4">
                <li><Link to="/" className="text-blue-600 hover:text-blue-800">Home</Link></li>
                {isAuthenticated ? (
                  <>
                    <li><Link to="/dashboard" className="text-blue-600 hover:text-blue-800">Dashboard</Link></li>
                    <li>
                      <span className="text-gray-600">Welcome, {user?.username}</span>
                    </li>
                    <li>
                      <button 
                        onClick={handleLogout}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Logout
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li><Link to="/login" className="text-blue-600 hover:text-blue-800">Login</Link></li>
                    <li><Link to="/register" className="text-blue-600 hover:text-blue-800">Register</Link></li>
                  </>
                )}
              </ul>
            </nav>
          </div>
        </header>
      )}
      <main className="">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
      {!isAuthPage && (
        <footer className="bg-white border-t border-gray-200 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm text-gray-500">
              &copy; {new Date().getFullYear()} Secure Leave and Performance Review System. All rights reserved.
            </p>
          </div>
        </footer>
      )}
    </div>
  );
};

export default Layout;
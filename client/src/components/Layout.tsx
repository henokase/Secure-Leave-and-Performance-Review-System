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

  // Auth pages (including OTP/MFA steps) use the minimal full-screen layout
  // without navbar/footer. Match both base paths and parameterized routes.
  const authPathPrefixes = [
    '/login',
    '/register',
    '/verify-email/',
    '/login/otp/',
    '/mfa-setup/',
    '/mfa-login/',
  ];
  const isAuthPage = authPathPrefixes.some((prefix) =>
    location.pathname === prefix || location.pathname.startsWith(prefix)
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (isAuthPage) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-semibold text-white">
                SL
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-900">Secure Leave &amp; Reviews</span>
                <span className="text-xs text-slate-500">Internal HR platform</span>
              </div>
            </div>
            <nav className="flex items-center gap-3 text-sm">
              <Link
                to="/"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                Home
              </Link>
              {isAuthenticated && (
                <Link
                  to="/dashboard"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                >
                  Dashboard
                </Link>
              )}
              {!isAuthenticated && (
                <>
                  <Link
                    to="/login"
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 transition-colors"
                  >
                    Get started
                  </Link>
                </>
              )}
              {isAuthenticated && (
                <div className="flex items-center gap-3">
                  <span className="hidden text-xs text-slate-500 sm:inline">
                    Signed in as <span className="font-medium text-slate-900">{user?.username}</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </nav>
          </div>
        </header>

        <main className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            {children}
          </div>
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
            <p>
              &copy; {new Date().getFullYear()} Secure Leave and Performance Review System.
            </p>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] uppercase tracking-wide text-slate-600">Internal</span>
              <span>Multi-factor authentication &amp; RBAC enabled</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Layout;
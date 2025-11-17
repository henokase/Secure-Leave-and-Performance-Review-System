import React from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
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

  if (isAuthPage) {
    // MFA setup needs more width due to its content
    const isMFASetup = location.pathname.startsWith('/mfa-setup/');
    const maxWidth = isMFASetup ? 'max-w-4xl' : 'max-w-md';
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-slate-900 flex items-center justify-center px-4">
        <div className={`w-full ${maxWidth}`}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-slate-900">
      <div className="flex min-h-screen flex-col">
        <Header />

        <main className="flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            {children}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Layout;
import React, { createContext, useContext } from 'react';
import { useAuth } from '../hooks/useAuth';
import type { User } from '../services/auth.service';
import type { ApiResponse } from '../services/api';

// Define the shape of our auth context
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isAuthInitialized: boolean;
  register: (params: { username: string; email: string; password: string; recaptchaResponse: string }) => Promise<ApiResponse<any> | null>;
  login: (params: { username: string; password: string; recaptchaResponse: string }) => Promise<ApiResponse<any> | null>;
  verifyMFA: (params: { userId: string; token: string; backupCode?: string }) => Promise<ApiResponse<any> | null>;
  logout: () => void;
  refresh: () => Promise<ApiResponse<any> | null>;
  pendingRegistration: { pendingId: string } | null;
  verifyRegistrationEmailOTP: (pendingId: string, otp: string) => Promise<ApiResponse<{ pendingId: string }> | null>;
  getRegistrationMFASetup: (pendingId: string) => Promise<ApiResponse<{ pendingId: string; qrCode: string; secret: string; backupCodes: string[] }> | null>;
  verifyLoginEmailOTP: (userId: string, otp: string) => Promise<ApiResponse<{ success: true }> | null>;
  resendRegistrationEmailOTP: (pendingId: string) => Promise<ApiResponse<{ success: true }> | null>;
  resendLoginEmailOTP: (userId: string) => Promise<ApiResponse<{ success: true }> | null>;
}

// Create the context with default values
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useAuth();
  
  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  
  return context;
};
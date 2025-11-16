import { useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import type { User } from '../services/auth.service';
import type { ApiResponse } from '../services/api';

// Register function parameters
interface RegisterParams {
  username: string;
  email: string;
  password: string;
  recaptchaResponse: string;
}

// Login function parameters
interface LoginParams {
  username: string;
  password: string;
  recaptchaResponse: string;
}

// MFA verification parameters
interface MFAVerifyParams {
  userId: string;
  token: string;
  backupCode?: string;
}

// Register response data (matches backend /auth/register response)
interface RegisterResponseData {
  pendingId: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(authService.getCurrentUser());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(authService.isAuthenticated());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingRegistration, setPendingRegistration] = useState<RegisterResponseData | null>(null);
  const [isAuthInitialized, setIsAuthInitialized] = useState<boolean>(false);

  // Register a new user (returns pendingId)
  const register = async (params: RegisterParams): Promise<ApiResponse<RegisterResponseData> | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.register(params);

      if (response.status === 'error') {
        setError(response.message);
        return response;
      }

      setPendingRegistration(response.data);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { status: 'error', message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Login user
  const login = async (params: LoginParams): Promise<ApiResponse<any> | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login(params);

      if (response.status === 'error') {
        setError(response.message);
        return response;
      }

      // If MFA is not required, user is fully authenticated
      if (!response.data.requiresMFA) {
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
        setIsAuthenticated(true);
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { status: 'error', message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Verify MFA token
  const verifyMFA = async (params: MFAVerifyParams): Promise<ApiResponse<any> | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.verifyMFA(params);

      if (response.status === 'error') {
        setError(response.message);
        return response;
      }

      // Update user state
      const currentUser = authService.getCurrentUser();
      setUser(currentUser);
      setIsAuthenticated(true);

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { status: 'error', message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Logout user
  const logout = async () => {
    await authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  // Refresh token
  const refresh = async (): Promise<ApiResponse<any> | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.refresh();

      if (response.status === 'error') {
        setError(response.message);
        // If refresh fails, logout user
        logout();
        return response;
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      // If refresh fails, logout user
      logout();
      return { status: 'error', message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyRegistrationEmailOTP = async (pendingId: string, otp: string): Promise<ApiResponse<{ pendingId: string }> | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.verifyRegistrationEmailOTP({ pendingId, otp });

      if (response.status === 'error') {
        setError(response.message);
        return response;
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { status: 'error', message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const getRegistrationMFASetup = async (pendingId: string): Promise<ApiResponse<{ pendingId: string; qrCode: string; secret: string; backupCodes: string[] }> | null> => {
    // Do not toggle global isLoading here, otherwise PublicRoute will
    // unmount/remount MFASetup repeatedly. Just call the API and surface
    // any error.
    try {
      const response = await authService.getRegistrationMFASetup(pendingId);

      if (response.status === 'error') {
        setError(response.message);
        return response;
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { status: 'error', message: errorMessage };
    }
  };

  const verifyLoginEmailOTP = async (userId: string, otp: string): Promise<ApiResponse<{ success: true }> | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.verifyLoginEmailOTP({ userId, otp });

      if (response.status === 'error') {
        setError(response.message);
        return response;
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { status: 'error', message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const resendRegistrationEmailOTP = async (pendingId: string): Promise<ApiResponse<{ success: true }> | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.resendRegistrationEmailOTP(pendingId);

      if (response.status === 'error') {
        setError(response.message);
        return response;
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { status: 'error', message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const resendLoginEmailOTP = async (userId: string): Promise<ApiResponse<{ success: true }> | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.resendLoginEmailOTP(userId);

      if (response.status === 'error') {
        setError(response.message);
        return response;
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      return { status: 'error', message: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Check authentication status
  useEffect(() => {
    const initializeAuth = async () => {
      // Try to get user from existing access token
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        setIsAuthenticated(true);
        return;
      }

      // If no access token but a refresh token cookie exists, attempt to refresh
      const response = await authService.refresh();
      if (response.status === 'success') {
        const refreshedUser = authService.getCurrentUser();
        setUser(refreshedUser);
        setIsAuthenticated(!!refreshedUser);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }

      setIsAuthInitialized(true);
    };

    void initializeAuth();
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    register,
    login,
    verifyMFA,
    logout,
    refresh,
    pendingRegistration,
    verifyRegistrationEmailOTP,
    getRegistrationMFASetup,
    verifyLoginEmailOTP,
    resendRegistrationEmailOTP,
    resendLoginEmailOTP,
    isAuthInitialized,
  };
};
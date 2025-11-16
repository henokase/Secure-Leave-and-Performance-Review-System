import { apiService } from './api';
import type { ApiResponse } from './api';

// User type based on backend User model
export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  clearance: string;
}

// Register request payload
interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  recaptchaResponse: string;
}

// Login request payload
interface LoginRequest {
  username: string;
  password: string;
  recaptchaResponse: string;
}

// Register response data: pending registration ID (MFA setup is loaded after email OTP verification)
interface RegisterResponseData {
  pendingId: string;
}

// Login response data
interface LoginResponseData {
  user?: User;
  accessToken?: string;
  requiresMFA: boolean;
  userId?: string;
}

// Registration email OTP verification request
interface RegistrationEmailOtpVerifyRequest {
  pendingId: string;
  otp: string;
}

// Registration MFA setup response
interface RegistrationMFASetupResponse {
  pendingId: string;
  qrCode: string;
  secret: string;
  backupCodes: string[];
}

// Login email OTP verification request
interface LoginEmailOtpVerifyRequest {
  userId: string;
  otp: string;
}

// MFA verification request
interface MFAVerifyRequest {
  userId: string;
  token: string;
  backupCode?: string;
}

// MFA verification response
interface MFAVerifyResponse {
  accessToken: string;
}

// Refresh token response
interface RefreshTokenResponse {
  accessToken: string;
}

class AuthService {
  constructor() {
    // Register a handler to automatically refresh the access token on 401 responses
    apiService.setUnauthorizedHandler(this.handleUnauthorized.bind(this));
  }

  // Verify registration email OTP
  async verifyRegistrationEmailOTP(
    data: RegistrationEmailOtpVerifyRequest
  ): Promise<ApiResponse<{ pendingId: string }>> {
    return apiService.post<{ pendingId: string }>('/auth/register/email-otp-verify', data);
  }

  // Load MFA setup data for a pending registration after email verification
  async getRegistrationMFASetup(
    pendingId: string
  ): Promise<ApiResponse<RegistrationMFASetupResponse>> {
    return apiService.post<RegistrationMFASetupResponse>('/auth/register/mfa-setup', { pendingId });
  }

  // Verify login email OTP
  async verifyLoginEmailOTP(
    data: LoginEmailOtpVerifyRequest
  ): Promise<ApiResponse<{ success: true }>> {
    return apiService.post<{ success: true }>('/auth/login/email-otp-verify', data);
  }

  // Resend registration email OTP
  async resendRegistrationEmailOTP(pendingId: string): Promise<ApiResponse<{ success: true }>> {
    return apiService.post<{ success: true }>('/auth/register/email-otp-resend', { pendingId });
  }

  // Resend login email OTP
  async resendLoginEmailOTP(userId: string): Promise<ApiResponse<{ success: true }>> {
    return apiService.post<{ success: true }>('/auth/login/email-otp-resend', { userId });
  }

  // Handle 401 responses by attempting to refresh the access token
  private async handleUnauthorized(): Promise<boolean> {
    const response = await this.refresh();
    return response.status === 'success';
  }

  // Register a new user
  async register(data: RegisterRequest): Promise<ApiResponse<RegisterResponseData>> {
    return apiService.post<RegisterResponseData>('/auth/register', data);
  }

  // Login user
  async login(data: LoginRequest): Promise<ApiResponse<LoginResponseData>> {
    const response = await apiService.post<LoginResponseData>('/auth/login', data);
    
    // If login is successful and MFA is not required, store the access token
    if (
      response.status === 'success' &&
      response.data.accessToken &&
      !response.data.requiresMFA
    ) {
      apiService.setAccessToken(response.data.accessToken);
    }
    
    return response;
  }

  // Verify MFA token
  async verifyMFA(data: MFAVerifyRequest): Promise<ApiResponse<MFAVerifyResponse>> {
    const response = await apiService.post<MFAVerifyResponse>('/auth/mfa/verify', data);
    
    // If MFA verification is successful, store the access token
    if (response.status === 'success' && response.data.accessToken) {
      apiService.setAccessToken(response.data.accessToken);
    }
    
    return response;
  }

  // Refresh access token
  async refresh(): Promise<ApiResponse<RefreshTokenResponse>> {
    const response = await apiService.post<RefreshTokenResponse>('/auth/refresh');
    
    // If refresh is successful, update the access token
    if (response.status === 'success' && response.data.accessToken) {
      apiService.setAccessToken(response.data.accessToken);
    }
    
    return response;
  }

  // Logout user (clear token)
  async logout(): Promise<void> {
    try {
      await apiService.post<unknown>('/auth/logout');
    } catch (error) {
      // Ignore errors on logout; we'll still clear local state
    } finally {
      apiService.setAccessToken(null);
    }
  }

  // Complete MFA-based registration after user verifies TOTP code
  async completeRegistration(
    pendingId: string,
    token: string
  ): Promise<ApiResponse<{ success: true }>> {
    return apiService.post<{ success: true }>('/auth/mfa/setup/verify', {
      pendingId,
      token,
    });
  }

  // Get current user from token
  getCurrentUser(): User | null {
    const token = apiService.getAccessToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.userId,
        username: payload.username,
        email: '', // Not available in token
        role: payload.role,
        clearance: payload.clearance || 'PUBLIC',
      };
    } catch (error) {
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getCurrentUser();
  }
}

// Create and export the auth service instance
export const authService = new AuthService();
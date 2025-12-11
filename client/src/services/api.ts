// API service for handling HTTP requests
const API_BASE_URL = 'http://localhost:5000/api';

interface ApiError {
  status: 'error';
  message: string;
  details?: string[];
}

// Generic API response type
type ApiResponse<T> = 
  | { status: 'success'; data: T; message?: string }
  | ApiError;

class ApiService {
  private baseUrl: string;
  private accessToken: string | null = null;
  private unauthorizedHandler?: () => Promise<boolean>;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  // Register a handler to be called when a request returns 401 (unauthorized)
  setUnauthorizedHandler(handler: () => Promise<boolean>) {
    this.unauthorizedHandler = handler;
  }

  // Set the access token for authenticated requests
  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  // Get the access token
  getAccessToken(): string | null {
    return this.accessToken;
  }

  // Generic fetch method with common headers
  private async fetch<T>(
    endpoint: string,
    options: RequestInit = {},
    skipAuthRetry: boolean = false
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    // Set default headers
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add authorization header if token exists
    if (this.accessToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
      credentials: 'include', // Include cookies for refresh token
    };

    try {
      const response = await fetch(url, config);
      const data: ApiResponse<T> = await response.json();

      if (!response.ok) {
        // If unauthorized and we have a handler, attempt to refresh and retry once
        // Skip this logic for auth endpoints themselves (e.g. /auth/refresh, /auth/login)
        const isAuthEndpoint = endpoint.startsWith('/auth/');
        if (response.status === 401 && !skipAuthRetry && this.unauthorizedHandler && !isAuthEndpoint) {
          const handled = await this.unauthorizedHandler();
          if (handled) {
            return this.fetch<T>(endpoint, options, true);
          }
        }

        return {
          status: 'error',
          message: data.message || `HTTP error! status: ${response.status}`,
        };
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'An unknown error occurred',
      };
    }
  }

  // GET request
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, { method: 'GET' });
  }

  // POST request
  async post<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  // PUT request
  async put<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  // PATCH request
  async patch<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.fetch<T>(endpoint, { method: 'DELETE' });
  }
}

// Create and export the API service instance
export const apiService = new ApiService(API_BASE_URL);

// Export types for use in other files
export type { ApiResponse, ApiError };
import { apiService, type ApiResponse } from './api';

export type AdminUserRole = 'ADMIN' | 'MANAGER' | 'HR' | 'EMPLOYEE';
export type AdminUserClearance = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL';

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: AdminUserRole;
  department?: string | null;
  clearance?: AdminUserClearance | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: AdminUserRole | '';
}

export interface PaginatedUsers {
  users: AdminUser[];
  total: number;
  page: number;
  limit: number;
}

export interface UpsertUserPayload {
  username: string;
  email: string;
  role: AdminUserRole;
  department?: string | null;
  clearance?: AdminUserClearance | null;
  password?: string; // required for create, optional for update
}

const buildQueryString = (params: Record<string, string | number | undefined | null>) => {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  return query ? `?${query}` : '';
};

export const adminUserService = {
  async getUsers(params: GetUsersParams = {}): Promise<ApiResponse<PaginatedUsers>> {
    const { page = 1, limit = 10, search, role } = params;
    const query = buildQueryString({ page, limit, search, role });
    return apiService.get<PaginatedUsers>(`/admin/users${query}`);
  },

  async getUserById(id: string): Promise<ApiResponse<AdminUser>> {
    return apiService.get<AdminUser>(`/admin/users/${id}`);
  },

  async createUser(payload: UpsertUserPayload): Promise<ApiResponse<AdminUser>> {
    return apiService.post<AdminUser>('/admin/users', payload);
  },

  async updateUser(id: string, payload: UpsertUserPayload): Promise<ApiResponse<AdminUser>> {
    return apiService.put<AdminUser>(`/admin/users/${id}`, payload);
  },

  async deleteUser(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return apiService.delete<{ success: boolean }>(`/admin/users/${id}`);
  },


  async resetUserPassword(id: string): Promise<ApiResponse<AdminUser>> {
    return apiService.post<AdminUser>(`/admin/users/${id}/reset-password`, {});
  },
};

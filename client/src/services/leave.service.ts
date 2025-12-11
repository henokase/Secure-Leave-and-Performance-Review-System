import { apiService, type ApiResponse } from './api';

export interface LeaveRequest {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    username: string;
    email: string;
    department?: string;
  };
}

export interface CreateLeaveData {
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveStats {
  pending: number;
  approved: number;
  rejected: number;
  thisMonth: number;
}

export class LeaveService {
  // Get all leaves for the current user
  async getMyLeaves(): Promise<ApiResponse<{ leaves: LeaveRequest[] }>> {
    return apiService.get<{ leaves: LeaveRequest[] }>('/leave/my');
  }

  // Get pending leaves for admin/manager approval
  async getPendingLeaves(): Promise<ApiResponse<{ leaves: LeaveRequest[] }>> {
    return apiService.get<{ leaves: LeaveRequest[] }>('/leave/pending/approval');
  }

  // Get a specific leave by ID
  async getLeaveById(leaveId: string): Promise<ApiResponse<{ leave: LeaveRequest }>> {
    return apiService.get<{ leave: LeaveRequest }>(`/leave/${leaveId}`);
  }

  // Create a new leave request
  async createLeave(leaveData: CreateLeaveData): Promise<ApiResponse<{ leave: LeaveRequest }>> {
    return apiService.post<{ leave: LeaveRequest }>('/leave', leaveData);
  }

  // Update an existing leave request
  async updateLeave(leaveId: string, leaveData: Partial<CreateLeaveData>): Promise<ApiResponse<{ leave: LeaveRequest }>> {
    return apiService.patch<{ leave: LeaveRequest }>(`/leave/${leaveId}`, leaveData);
  }

  // Delete a leave request
  async deleteLeave(leaveId: string): Promise<ApiResponse<{ leave: LeaveRequest }>> {
    return apiService.delete<{ leave: LeaveRequest }>(`/leave/${leaveId}`);
  }

  // Process a leave request (approve or reject)
  async processLeave(leaveId: string, action: 'APPROVED' | 'REJECTED'): Promise<ApiResponse<{ leave: LeaveRequest }>> {
    return apiService.patch<{ leave: LeaveRequest }>(`/leave/${leaveId}/process`, { action });
  }

  // Calculate leave statistics
  calculateStats(leaves: LeaveRequest[]): LeaveStats {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return {
      pending: leaves.filter(leave => leave.status === 'PENDING').length,
      approved: leaves.filter(leave => leave.status === 'APPROVED').length,
      rejected: leaves.filter(leave => leave.status === 'REJECTED').length,
      thisMonth: leaves.filter(leave => {
        const leaveDate = new Date(leave.createdAt);
        return leaveDate.getMonth() === currentMonth && leaveDate.getFullYear() === currentYear;
      }).length
    };
  }

  // Helper function to calculate leave duration in days
  calculateDuration(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end date
    return diffDays;
  }

  // Helper function to format date range
  formatDateRange(startDate: string, endDate: string): string {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const formatOptions: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    };

    if (start.getTime() === end.getTime()) {
      return start.toLocaleDateString('en-US', formatOptions);
    }

    return `${start.toLocaleDateString('en-US', formatOptions)} - ${end.toLocaleDateString('en-US', formatOptions)}`;
  }

  // Helper function to get status color classes
  getStatusColor(status: string): string {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}

export const leaveService = new LeaveService();
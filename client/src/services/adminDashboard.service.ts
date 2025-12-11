import { apiService, type ApiResponse } from './api';

export interface SystemStats {
  totalUsers: number;
  totalLeaves: number;
  totalReviews: number;
  pendingLeaves: number;
  timestamp: string;
}

export interface SystemHealth {
  status: string;
  uptime: number;
  memory: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
    arrayBuffers: number;
  };
  timestamp: string;
}

export interface PerformanceMetrics {
  cpuUsage: number;
  memoryUsage: {
    total: number;
    free: number;
    used: number;
    percentage: number;
  };
  responseTime: number;
  activeConnections: number;
  timestamp: string;
}

export interface RecentActivity {
  timestamp: string;
  level: string;
  message: string;
  meta?: any;
}

export interface DashboardData {
  stats: SystemStats;
  health: SystemHealth;
  performance: PerformanceMetrics;
  recentActivity: RecentActivity[];
}

export const adminDashboardService = {
  async getSystemStats(): Promise<ApiResponse<{ stats: SystemStats }>> {
    return apiService.get<{ stats: SystemStats }>('/admin/monitoring/stats');
  },

  async getSystemHealth(): Promise<ApiResponse<{ health: SystemHealth }>> {
    return apiService.get<{ health: SystemHealth }>('/admin/monitoring/health');
  },

  async getPerformanceMetrics(): Promise<ApiResponse<{ metrics: PerformanceMetrics }>> {
    return apiService.get<{ metrics: PerformanceMetrics }>('/admin/monitoring/performance');
  },

  async getRecentActivity(): Promise<ApiResponse<{ entries: RecentActivity[] }>> {
    // Get recent logs as activity (limit to 10 most recent)
    return apiService.get<{ entries: RecentActivity[] }>('/admin/logs?page=1&limit=10');
  },

  async getDashboardData(): Promise<DashboardData> {
    try {
      const [statsResponse, healthResponse, performanceResponse, activityResponse] = await Promise.all([
        this.getSystemStats(),
        this.getSystemHealth(),
        this.getPerformanceMetrics(),
        this.getRecentActivity(),
      ]);

      if (statsResponse.status !== 'success') {
        throw new Error(statsResponse.message || 'Failed to load system stats');
      }

      if (healthResponse.status !== 'success') {
        throw new Error(healthResponse.message || 'Failed to load system health');
      }

      if (performanceResponse.status !== 'success') {
        throw new Error(performanceResponse.message || 'Failed to load performance metrics');
      }

      if (activityResponse.status !== 'success') {
        throw new Error(activityResponse.message || 'Failed to load recent activity');
      }

      return {
        stats: statsResponse.data.stats,
        health: healthResponse.data.health,
        performance: performanceResponse.data.metrics,
        recentActivity: activityResponse.data.entries || [],
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  },
};
import { apiService, type ApiResponse } from './api';

export type LogLevel = 'info' | 'warn' | 'error' | 'debug' | 'http' | string;

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  meta?: Record<string, any> | null;
}

export interface PaginatedLogs {
  entries: LogEntry[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface GetLogsParams {
  page?: number;
  limit?: number;
  level?: string;
  startDate?: string;
  endDate?: string;
}

export interface SearchLogsParams {
  keywords: string;
  page?: number;
  limit?: number;
}

const buildQueryString = (params: Record<string, string | number | undefined | null>) => {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  return query ? `?${query}` : '';
};

export const adminLogService = {
  async getLogs(params: GetLogsParams = {}): Promise<ApiResponse<PaginatedLogs>> {
    const { page = 1, limit = 50, level, startDate, endDate } = params;
    const query = buildQueryString({ page, limit, level, startDate, endDate });
    return apiService.get<PaginatedLogs>(`/admin/logs${query}`);
  },

  async searchLogs(params: SearchLogsParams): Promise<ApiResponse<PaginatedLogs>> {
    const { keywords, page = 1, limit = 50 } = params;
    return apiService.post<PaginatedLogs>('/admin/logs/search', {
      keywords,
      page,
      limit,
    });
  },

  async downloadLogFile(fileName: string): Promise<ApiResponse<{ content: string }>> {
    const query = buildQueryString({ fileName });
    return apiService.get<{ content: string }>(`/admin/logs/download${query}`);
  },
};

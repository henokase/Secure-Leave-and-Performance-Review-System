import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UsersIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  // ServerIcon,
} from '@heroicons/react/24/outline';
import { adminDashboardService, type DashboardData } from '../../services/adminDashboard.service';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await adminDashboardService.getDashboardData();
        setDashboardData(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard data');
        console.error('Dashboard data fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
    
    // Refresh dashboard data every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Helper function to format uptime
  // const formatUptime = (uptime: number): string => {
  //   const days = Math.floor(uptime / (24 * 3600));
  //   const hours = Math.floor((uptime % (24 * 3600)) / 3600);
  //   const minutes = Math.floor((uptime % 3600) / 60);
    
  //   if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  //   if (hours > 0) return `${hours}h ${minutes}m`;
  //   return `${minutes}m`;
  // };

  // Helper function to get activity icon and color
  const getActivityIcon = (level: string, message: string) => {
    if (message.toLowerCase().includes('user') && message.toLowerCase().includes('register')) {
      return { icon: UsersIcon, color: 'bg-green-500' };
    }
    if (message.toLowerCase().includes('leave')) {
      return { icon: DocumentTextIcon, color: 'bg-blue-500' };
    }
    if (level === 'error' || message.toLowerCase().includes('error') || message.toLowerCase().includes('failed')) {
      return { icon: ExclamationTriangleIcon, color: 'bg-red-500' };
    }
    if (level === 'warn' || message.toLowerCase().includes('warning') || message.toLowerCase().includes('alert')) {
      return { icon: ExclamationTriangleIcon, color: 'bg-yellow-500' };
    }
    return { icon: ClockIcon, color: 'bg-gray-500' };
  };

  // Helper function to format timestamp
  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading dashboard</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="p-6">
        <p className="text-gray-500">No dashboard data available</p>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Users',
      value: dashboardData.stats.totalUsers.toString(),
      change: `Active System`,
      changeType: 'neutral',
      icon: UsersIcon,
    },
    {
      name: 'Pending Leave Requests',
      value: dashboardData.stats.pendingLeaves.toString(),
      change: `${dashboardData.stats.totalLeaves} Total`,
      changeType: dashboardData.stats.pendingLeaves > 0 ? 'increase' : 'neutral',
      icon: DocumentTextIcon,
    },
    {
      name: 'Performance Reviews',
      value: dashboardData.stats.totalReviews.toString(),
      change: 'All Time',
      changeType: 'neutral',
      icon: ChartBarIcon,
    },
    // {
    //   name: 'System Status',
    //   value: dashboardData.health.status === 'healthy' ? 'Healthy' : 'Issues',
    //   change: formatUptime(dashboardData.health.uptime),
    //   changeType: dashboardData.health.status === 'healthy' ? 'decrease' : 'increase',
    //   icon: dashboardData.health.status === 'healthy' ? ServerIcon : ExclamationTriangleIcon,
    // },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Overview of system activity and key metrics</p>
        </div>
        <button
          onClick={() => {
            setIsLoading(true);
            adminDashboardService.getDashboardData()
              .then(setDashboardData)
              .catch(err => setError(err.message || 'Failed to refresh data'))
              .finally(() => setIsLoading(false));
          }}
          disabled={isLoading}
          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          <svg className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <stat.icon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </div>
                      <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                        stat.changeType === 'increase' ? 'text-green-600' : 
                        stat.changeType === 'decrease' ? 'text-red-600' : 
                        'text-gray-500'
                      }`}>
                        {stat.change}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* System Performance */}
      {/* <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Performance</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center">
                <CpuChipIcon className="h-6 w-6 text-blue-600" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">CPU Usage</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {(dashboardData.performance.cpuUsage * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center">
                <ServerIcon className="h-6 w-6 text-green-600" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Memory Usage</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {dashboardData.performance.memoryUsage.percentage.toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatBytes(dashboardData.performance.memoryUsage.used)} / {formatBytes(dashboardData.performance.memoryUsage.total)}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center">
                <ClockIcon className="h-6 w-6 text-purple-600" />
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">Uptime</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatUptime(dashboardData.health.uptime)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> */}

      {/* Quick Actions */}
      {/* <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <button 
              onClick={() => navigate('/admin/users')}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              <UsersIcon className="h-4 w-4 mr-2" />
              Manage Users
            </button>
            <button 
              onClick={() => navigate('/admin/leave-management')}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              <DocumentTextIcon className="h-4 w-4 mr-2" />
              Leave Management
            </button>
            <button 
              onClick={() => navigate('/admin/security-audit')}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              <ChartBarIcon className="h-4 w-4 mr-2" />
              Security Audit
            </button>
          </div>
        </div>
      </div> */}

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
            <button 
              onClick={() => navigate('/admin/logs')}
              className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
            >
              View all logs
            </button>
          </div>
          <div className="flow-root">
            {dashboardData.recentActivity && dashboardData.recentActivity.length > 0 ? (
              <ul className="-mb-8">
                {dashboardData.recentActivity.slice(0, 5).map((activity, index) => {
                  const { icon: ActivityIcon, color } = getActivityIcon(activity.level, activity.message);
                  const isLast = index === dashboardData.recentActivity.slice(0, 5).length - 1;
                  
                  return (
                    <li key={index} className={isLast ? 'relative' : 'relative pb-8'}>
                      {!isLast && (
                        <div className="absolute top-8 left-4 -ml-px h-full w-0.5 bg-gray-200" />
                      )}
                      <div className="relative flex space-x-3">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-full ${color}`}>
                          <ActivityIcon className="h-4 w-4 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div>
                            <p className="text-sm text-gray-900">
                              {activity.message}
                              {activity.meta?.userId && (
                                <span className="font-medium"> (User ID: {activity.meta.userId})</span>
                              )}
                              {activity.meta?.username && (
                                <span className="font-medium"> by {activity.meta.username}</span>
                              )}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatTimestamp(activity.timestamp)} • {activity.level.toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="text-center py-8">
                <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
import React, { useState, useEffect } from 'react';
import { useAuthContext } from '../../contexts/AuthContext';
import { leaveService, type LeaveRequest } from '../../services/leave.service';
import { reviewService, type Review } from '../../services/review.service';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  CalendarDaysIcon,
  ChartBarIcon,
  ClockIcon,
  CheckIcon,
  UsersIcon,
  DocumentTextIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';

interface DashboardStats {
  myLeaves: {
    pending: number;
    approved: number;
    rejected: number;
    thisMonth: number;
  };
  myReviews: {
    total: number;
    averageRating: number;
    lastReview: Review | null;
  };
  teamStats?: {
    totalMembers: number;
    pendingLeaves: number;
    pendingReviews: number;
  };
}

const Overview: React.FC = () => {
  const { user } = useAuthContext();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [recentLeaves, setRecentLeaves] = useState<LeaveRequest[]>([]);
  const [recentReviews, setRecentReviews] = useState<Review[]>([]);

  const hasManagementRole = user?.role === 'HR' || user?.role === 'MANAGER';

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load user's own leaves
      const myLeavesResponse = await leaveService.getMyLeaves();
      let myLeaves: LeaveRequest[] = [];
      if (myLeavesResponse.status === 'success') {
        myLeaves = myLeavesResponse.data.leaves;
        setRecentLeaves(myLeaves.slice(0, 3)); // Show 3 most recent
      }

      // Load user's reviews
      const myReviewsResponse = await reviewService.getMyEmployeeReviews();
      let myReviews: Review[] = [];
      if (myReviewsResponse.status === 'success') {
        myReviews = myReviewsResponse.data.reviews;
        setRecentReviews(myReviews.slice(0, 3)); // Show 3 most recent
      }

      // Calculate stats
      const dashboardStats: DashboardStats = {
        myLeaves: leaveService.calculateStats(myLeaves),
        myReviews: {
          total: myReviews.length,
          averageRating: myReviews.length > 0 
            ? myReviews.reduce((sum, review) => sum + review.rating, 0) / myReviews.length
            : 0,
          lastReview: myReviews.length > 0 ? myReviews[0] : null
        }
      };

      // Load team stats for managers/HR
      if (hasManagementRole) {
        try {
          const pendingLeavesResponse = await leaveService.getPendingLeaves();
          if (pendingLeavesResponse.status === 'success') {
            dashboardStats.teamStats = {
              totalMembers: 0, // This would need a separate API
              pendingLeaves: pendingLeavesResponse.data.leaves.length,
              pendingReviews: 0 // This would need a separate API
            };
          }
        } catch (err) {
          // Ignore team stats errors for now
        }
      }

      setStats(dashboardStats);
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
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
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-gray-600">Here's what's happening with your account today.</p>
        {user && (
          <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {user.role === 'HR' ? 'Human Resources' : user.role === 'MANAGER' ? 'Manager' : 'Employee'} • {user.clearance} Clearance
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">{error}</div>
          <button 
            onClick={loadDashboardData}
            className="mt-2 text-red-600 hover:text-red-800 underline"
          >
            Try again
          </button>
        </div>
      )}

      {stats && (
        <>
          {/* Personal Stats */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">My Status</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ClockIcon className="h-6 w-6 text-yellow-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Pending Leaves</dt>
                        <dd className="text-2xl font-semibold text-gray-900">{stats.myLeaves.pending}</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <CheckIcon className="h-6 w-6 text-green-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Approved Leaves</dt>
                        <dd className="text-2xl font-semibold text-gray-900">{stats.myLeaves.approved}</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <StarIcon className="h-6 w-6 text-purple-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Reviews</dt>
                        <dd className="text-2xl font-semibold text-gray-900">{stats.myReviews.total}</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ChartBarIcon className="h-6 w-6 text-blue-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Avg Rating</dt>
                        <dd className="text-2xl font-semibold text-gray-900">
                          {stats.myReviews.averageRating > 0 ? stats.myReviews.averageRating.toFixed(1) : '--'}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Team Stats for Managers/HR */}
          {hasManagementRole && stats.teamStats && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Team Overview</h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <DocumentTextIcon className="h-6 w-6 text-orange-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Pending Leave Requests</dt>
                          <dd className="text-2xl font-semibold text-gray-900">{stats.teamStats.pendingLeaves}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <ChartBarIcon className="h-6 w-6 text-indigo-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Pending Reviews</dt>
                          <dd className="text-2xl font-semibold text-gray-900">{stats.teamStats.pendingReviews}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <UsersIcon className="h-6 w-6 text-green-400" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Team Members</dt>
                          <dd className="text-2xl font-semibold text-gray-900">{stats.teamStats.totalMembers}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                to="/dashboard/leaves"
                className="block p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <div className="flex items-center">
                  <CalendarDaysIcon className="h-6 w-6 text-blue-600" />
                  <span className="ml-3 text-sm font-medium text-blue-900">Request Leave</span>
                </div>
              </Link>

              <Link
                to="/dashboard/reviews"
                className="block p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <div className="flex items-center">
                  <ChartBarIcon className="h-6 w-6 text-purple-600" />
                  <span className="ml-3 text-sm font-medium text-purple-900">View Reviews</span>
                </div>
              </Link>

              {hasManagementRole && (
                <>
                  <Link
                    to="/dashboard/manage-leaves"
                    className="block p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <div className="flex items-center">
                      <DocumentTextIcon className="h-6 w-6 text-green-600" />
                      <span className="ml-3 text-sm font-medium text-green-900">Approve Leaves</span>
                    </div>
                  </Link>

                  <Link
                    to="/dashboard/manage-reviews"
                    className="block p-4 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors"
                  >
                    <div className="flex items-center">
                      <UsersIcon className="h-6 w-6 text-orange-600" />
                      <span className="ml-3 text-sm font-medium text-orange-900">Manage Reviews</span>
                    </div>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Leaves */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">Recent Leave Requests</h3>
                <Link
                  to="/dashboard/leaves"
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  View all
                </Link>
              </div>
              <div className="p-6">
                {recentLeaves.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No recent leave requests</p>
                ) : (
                  <div className="space-y-3">
                    {recentLeaves.map((leave) => (
                      <div key={leave.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {leaveService.formatDateRange(leave.startDate, leave.endDate)}
                          </p>
                          <p className="text-xs text-gray-500">{leave.reason}</p>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(leave.status)}`}>
                          {leave.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Reviews */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">Recent Reviews</h3>
                <Link
                  to="/dashboard/reviews"
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  View all
                </Link>
              </div>
              <div className="p-6">
                {recentReviews.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No recent reviews</p>
                ) : (
                  <div className="space-y-3">
                    {recentReviews.map((review) => (
                      <div key={review.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            By {review.reviewer?.username || 'Unknown'}
                          </p>
                          <p className="text-xs text-gray-500">{formatDate(review.createdAt)}</p>
                        </div>
                        <div className="flex items-center">
                          <span className="text-lg font-bold text-gray-900">{review.rating.toFixed(1)}</span>
                          <StarIcon className="h-4 w-4 text-yellow-400 ml-1" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Overview;
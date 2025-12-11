import React, { useState, useEffect } from 'react';
import { CalendarIcon, ClockIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { leaveService, type LeaveRequest, type LeaveStats } from '../../services/leave.service';
import { useAuthContext } from '../../contexts/AuthContext';

const LeaveManagement: React.FC = () => {
  const { user } = useAuthContext();
  const isManagerOrHR = user?.role === 'MANAGER' || user?.role === 'HR';

  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [stats, setStats] = useState<LeaveStats>({ pending: 0, approved: 0, rejected: 0, thisMonth: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'APPROVED' | 'REJECTED' | null>(null);
  const [confirmTargetLeave, setConfirmTargetLeave] = useState<LeaveRequest | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Load pending leaves when component mounts
  useEffect(() => {
    loadPendingLeaves();
  }, []);

  const loadPendingLeaves = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await leaveService.getPendingLeaves();
      
      if (response.status === 'success') {
        setLeaves(response.data.leaves);
        setStats(leaveService.calculateStats(response.data.leaves));
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  };

  const handleViewLeave = (leave: LeaveRequest) => {
    setSelectedLeave(leave);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedLeave(null);
  };

  const openConfirmModal = (leave: LeaveRequest, action: 'APPROVED' | 'REJECTED') => {
    setConfirmTargetLeave(leave);
    setConfirmAction(action);
    setIsConfirmModalOpen(true);
  };

  const handleCloseConfirmModal = () => {
    if (isProcessing) return;
    setIsConfirmModalOpen(false);
    setConfirmAction(null);
    setConfirmTargetLeave(null);
  };

  const handleConfirmProcess = async () => {
    if (!confirmTargetLeave || !confirmAction) return;

    try {
      setIsProcessing(true);
      setError('');

      const response = await leaveService.processLeave(confirmTargetLeave.id, confirmAction);

      if (response.status === 'success') {
        await loadPendingLeaves();
        handleCloseConfirmModal();
      } else {
        setError(response.message || 'Failed to process leave request');
      }
    } catch (err) {
      setError('Failed to process leave request');
    } finally {
      setIsProcessing(false);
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
        <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
        <p className="text-gray-600">Review and manage employee leave requests</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">{error}</div>
          <button 
            onClick={loadPendingLeaves}
            className="mt-2 text-red-600 hover:text-red-800 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-6 w-6 text-yellow-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.pending}</dd>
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
                  <dt className="text-sm font-medium text-gray-500 truncate">Approved</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.approved}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <XMarkIcon className="h-6 w-6 text-red-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Rejected</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.rejected}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CalendarIcon className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">This Month</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.thisMonth}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Requests Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Leave Requests</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dates
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leaves.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    No leave requests found
                  </td>
                </tr>
              )}
              {leaves.map((leave) => (
                <tr key={leave.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-700">
                          {leave.user?.username?.slice(0, 2).toUpperCase() || 'NA'}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {leave.user?.username || 'Unknown Employee'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {leave.user?.department || 'No Department'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {leave.reason}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {leaveService.formatDateRange(leave.startDate, leave.endDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {leaveService.calculateDuration(leave.startDate, leave.endDate)} day{leaveService.calculateDuration(leave.startDate, leave.endDate) !== 1 ? 's' : ''}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${leaveService.getStatusColor(leave.status)}`}>
                      {leave.status === 'PENDING' ? 'Pending' : leave.status === 'APPROVED' ? 'Approved' : 'Rejected'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => handleViewLeave(leave)}
                        className="text-indigo-600 hover:text-indigo-900 transition-colors"
                      >
                        View
                      </button>
                      {isManagerOrHR && leave.status === 'PENDING' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openConfirmModal(leave, 'APPROVED')}
                            className="text-green-600 hover:text-green-800 transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => openConfirmModal(leave, 'REJECTED')}
                            className="text-red-600 hover:text-red-800 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Leave Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Leave Details"
        size="lg"
      >
        {selectedLeave && (
          <div className="space-y-6">
            {/* Employee Information */}
            <div className="border-b border-gray-200 pb-4">
              <h4 className="text-lg font-medium text-gray-900 mb-3">Employee Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLeave.user?.username || 'Unknown Employee'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLeave.user?.email || 'No email'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Department</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLeave.user?.department || 'No department'}</p>
                </div>
              </div>
            </div>

            {/* Leave Details */}
            <div className="border-b border-gray-200 pb-4">
              <h4 className="text-lg font-medium text-gray-900 mb-3">Leave Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type / Reason</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLeave.reason}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedLeave.status === 'PENDING'
                      ? 'Pending'
                      : selectedLeave.status === 'APPROVED'
                        ? 'Approved'
                        : 'Rejected'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Dates</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {leaveService.formatDateRange(selectedLeave.startDate, selectedLeave.endDate)}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Duration</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {leaveService.calculateDuration(selectedLeave.startDate, selectedLeave.endDate)} day
                    {leaveService.calculateDuration(selectedLeave.startDate, selectedLeave.endDate) !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Comments / Reason</label>
                <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-900">
                  {selectedLeave.reason || 'No additional comments'}
                </div>
              </div>
            </div>

            {/* Leave Metadata */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-3">Metadata</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Created At</label>
                  <p className="mt-1 text-sm text-gray-900">{new Date(selectedLeave.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Updated</label>
                  <p className="mt-1 text-sm text-gray-900">{new Date(selectedLeave.updatedAt).toLocaleString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Approved By</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLeave.approvedBy || 'Not approved'}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={isConfirmModalOpen}
        onClose={handleCloseConfirmModal}
        title={confirmAction === 'APPROVED' ? 'Approve Leave Request' : 'Reject Leave Request'}
        type="confirmation"
        size="md"
        description={
          confirmTargetLeave
            ? `Are you sure you want to ${confirmAction === 'APPROVED' ? 'approve' : 'reject'} the leave for ${confirmTargetLeave.user?.username || 'this employee'} from ${leaveService.formatDateRange(confirmTargetLeave.startDate, confirmTargetLeave.endDate)}?`
            : undefined
        }
        actions={[
          {
            label: 'Cancel',
            onClick: handleCloseConfirmModal,
            variant: 'secondary',
            disabled: isProcessing,
          },
          {
            label: confirmAction === 'APPROVED' ? 'Approve' : 'Reject',
            onClick: handleConfirmProcess,
            variant: confirmAction === 'APPROVED' ? 'success' : 'danger',
            loading: isProcessing,
          },
        ]}
      />
    </div>
  );
};

export default LeaveManagement;
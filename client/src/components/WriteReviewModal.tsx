import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { reviewService } from '../services/review.service';
import type { AdminUser } from '../services/adminUser.service';
import { useAuthContext } from '../contexts/AuthContext';

interface WriteReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

const WriteReviewModal: React.FC<WriteReviewModalProps> = ({ isOpen, onClose, onSubmitted }) => {
  const { user } = useAuthContext();
  const isManagerOrHR = user?.role === 'MANAGER' || user?.role === 'HR';

  const [writeStep, setWriteStep] = useState<'select' | 'form'>('select');
  const [candidateUsers, setCandidateUsers] = useState<AdminUser[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userLoading, setUserLoading] = useState(false);
  const [userError, setUserError] = useState<string>('');
  const [selectedEmployee, setSelectedEmployee] = useState<AdminUser | null>(null);

  const [rating, setRating] = useState<number>(0);
  const [comments, setComments] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) {
      setWriteStep('select');
      setSelectedEmployee(null);
      setUserSearch('');
      setRating(0);
      setComments('');
      setSubmitError('');
      setUserError('');
      setCandidateUsers([]);
    }
  }, [isOpen]);

  const loadCandidateUsers = async (searchTerm: string) => {
    try {
      setUserLoading(true);
      setUserError('');

      const query = searchTerm && searchTerm.trim() ? `?search=${encodeURIComponent(searchTerm.trim())}` : '';
      const response = await apiService.get<{ users: AdminUser[] }>(`/review/candidates${query}`);

      if (response.status === 'success') {
        setCandidateUsers(response.data.users);
      } else {
        setUserError(response.message || 'Failed to load users');
      }
    } catch (err) {
      setUserError('Failed to load users');
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !isManagerOrHR) return;
    void loadCandidateUsers(userSearch);
  }, [isOpen, userSearch, isManagerOrHR]);

  const handleSelectEmployee = (employee: AdminUser) => {
    setSelectedEmployee(employee);
    setWriteStep('form');
  };

  const handleSubmitReview = async () => {
    if (!selectedEmployee) return;

    if (rating <= 0 || rating > 5) {
      setSubmitError('Please provide a rating between 1 and 5.');
      return;
    }

    try {
      setSubmitLoading(true);
      setSubmitError('');

      const response = await reviewService.createReview({
        employeeId: selectedEmployee.id,
        rating,
        comments,
      });

      if (response.status === 'success') {
        if (onSubmitted) {
          onSubmitted();
        }
        onClose();
      } else {
        setSubmitError(response.message || 'Failed to create review');
      }
    } catch (err) {
      setSubmitError('Failed to create review');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && !submitLoading) {
      onClose();
    }
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !submitLoading) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, submitLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {writeStep === 'select' ? 'Select Employee to Review' : 'Write Performance Review'}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {user?.role === 'MANAGER'
                ? 'Choose an employee from your department and submit a performance review.'
                : 'Choose an employee and submit a performance review.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
            disabled={submitLoading}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-4 overflow-y-auto">
          {writeStep === 'select' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search users</label>
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by name or email"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <div className="border rounded-lg max-h-72 overflow-y-auto divide-y">
                {userLoading && (
                  <div className="p-4 text-sm text-gray-500">Loading users...</div>
                )}
                {userError && !userLoading && (
                  <div className="p-4 text-sm text-red-600">{userError}</div>
                )}
                {!userLoading && !userError && candidateUsers.length === 0 && (
                  <div className="p-4 text-sm text-gray-500">No users found.</div>
                )}
                {!userLoading &&
                  !userError &&
                  candidateUsers.map((candidate) => (
                    <button
                      key={candidate.id}
                      type="button"
                      onClick={() => handleSelectEmployee(candidate)}
                      className="w-full text-left px-4 py-3 hover:bg-indigo-50 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">{candidate.username}</p>
                        <p className="text-xs text-gray-500">{candidate.email}</p>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                        {candidate.department || 'No department'}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          )}

          {writeStep === 'form' && selectedEmployee && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Reviewing</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedEmployee.username}</p>
                  <p className="text-sm text-gray-500">{selectedEmployee.department || 'No department'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setWriteStep('select')}
                  className="text-sm text-indigo-600 hover:text-indigo-800"
                  disabled={submitLoading}
                >
                  Change employee
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rating (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    step={0.1}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Comments</label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={5}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  placeholder="Provide detailed feedback about performance, strengths, and areas for improvement."
                />
              </div>

              {submitError && <div className="text-sm text-red-600">{submitError}</div>}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  disabled={submitLoading}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmitReview}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                  disabled={submitLoading}
                >
                  {submitLoading ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WriteReviewModal;

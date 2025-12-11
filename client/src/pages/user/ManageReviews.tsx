import React from 'react';
import { useAuthContext } from '../../contexts/AuthContext';
import ReviewManagement from '../admin/ReviewManagement';

const ManageReviews: React.FC = () => {
  const { user } = useAuthContext();

  // Check if user has permission to manage reviews
  if (user?.role !== 'HR' && user?.role !== 'MANAGER') {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">
            You don't have permission to access this page. Only HR and Manager roles can manage reviews.
          </div>
        </div>
      </div>
    );
  }

  // Reuse the existing ReviewManagement component
  return <ReviewManagement />;
};

export default ManageReviews;
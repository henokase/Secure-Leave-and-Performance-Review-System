import React from 'react';
import Modal from '../../Modal';
import { type AdminUser } from '../../../services/adminUser.service';

interface UserDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: AdminUser | null;
}

const UserDetailDrawer: React.FC<UserDetailDrawerProps> = ({ isOpen, onClose, user }) => {
  return (
    <Modal
      isOpen={isOpen && !!user}
      onClose={onClose}
      title={user ? `User: ${user.username}` : 'User Details'}
      size="lg"
    >
      {user && (
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-full bg-indigo-500 flex items-center justify-center text-white text-lg font-semibold">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">{user.username}</p>
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase">Role</p>
              <p className="text-sm text-gray-900">{user.role}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase">Department</p>
              <p className="text-sm text-gray-900">{user.department || '-'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase">Clearance</p>
              <p className="text-sm text-gray-900">{user.clearance || '-'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase">Created At</p>
              <p className="text-sm text-gray-900">{user.createdAt ? new Date(user.createdAt).toLocaleString() : '-'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase">Updated At</p>
              <p className="text-sm text-gray-900">{user.updatedAt ? new Date(user.updatedAt).toLocaleString() : '-'}</p>
            </div>
          </div>

          {/* Placeholder for aggregated context (leaves/reviews counts) */}
          <div className="mt-2 text-xs text-gray-500">
            Leave and review statistics can be integrated here using existing admin APIs.
          </div>
        </div>
      )}
    </Modal>
  );
};

export default UserDetailDrawer;

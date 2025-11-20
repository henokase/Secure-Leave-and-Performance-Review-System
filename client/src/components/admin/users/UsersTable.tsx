import React, { useState, useRef, useEffect } from 'react';
import { type AdminUser, type AdminUserRole } from '../../../services/adminUser.service';

interface UsersTableProps {
  users: AdminUser[];
  isLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onViewDetails: (user: AdminUser) => void;
  onEdit: (user: AdminUser) => void;
  onDelete: (user: AdminUser) => void;
  onResetPassword: (user: AdminUser) => void;
}

interface DropdownState {
  [key: string]: boolean;
}

const roleColorClasses: Record<AdminUserRole, string> = {
  ADMIN: 'bg-purple-100 text-purple-800',
  MANAGER: 'bg-blue-100 text-blue-800',
  HR: 'bg-pink-100 text-pink-800',
  EMPLOYEE: 'bg-green-100 text-green-800',
};

const UsersTable: React.FC<UsersTableProps> = ({
  users,
  isLoading,
  error,
  page,
  totalPages,
  onPageChange,
  onViewDetails,
  onEdit,
  onDelete,
  onResetPassword,
}) => {
  const [openDropdowns, setOpenDropdowns] = useState<DropdownState>({});
  const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const toggleDropdown = (userId: string) => {
    setOpenDropdowns(prev => ({
      [userId]: !prev[userId]  // Close all others, only toggle the clicked one
    }));
  };

  const closeDropdown = (userId: string) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [userId]: false
    }));
  };

  const closeAllDropdowns = () => {
    setOpenDropdowns({});
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isClickInsideAnyDropdown = Object.values(dropdownRefs.current).some(ref => 
        ref && ref.contains(event.target as Node)
      );
      
      if (!isClickInsideAnyDropdown) {
        closeAllDropdowns();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Users</h3>
        <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
      </div>

      {isLoading && (
        <div className="p-6 text-center text-gray-500">Loading users...</div>
      )}

      {error && !isLoading && (
        <div className="p-6 text-center text-red-600 text-sm">{error}</div>
      )}

      {!isLoading && !error && users.length === 0 && (
        <div className="p-6 text-center text-gray-500 text-sm">No users found.</div>
      )}

      {!isLoading && !error && users.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clearance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails(user)}
                      className="flex items-center text-left w-full focus:outline-none"
                    >
                      <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-700">
                          {user.username?.charAt(0).toUpperCase() ?? '?'}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.username}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${roleColorClasses[user.role]}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.department || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.clearance || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="relative inline-block text-left" ref={el => { dropdownRefs.current[user.id] = el; }}>
                      <button
                        type="button"
                        onClick={() => toggleDropdown(user.id)}
                        className="p-1 cursor-pointer text-gray-400 hover:text-gray-600 focus:outline-none"
                      >
                        <svg
                          className="h-4 w-4"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>

                      {openDropdowns[user.id] && (
                        <div className="origin-top-right absolute right-0 mt-1 w-40 rounded-md bg-white border border-gray-200 z-10">
                          <div className="py-1">
                            <button
                              onClick={() => {
                                onEdit(user);
                                closeDropdown(user.id);
                              }}
                              className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => {
                                onResetPassword(user);
                                closeDropdown(user.id);
                              }}
                              className="block w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                            >
                              Reset Password
                            </button>
                            <button
                              onClick={() => {
                                onDelete(user);
                                closeDropdown(user.id);
                              }}
                              className="block w-full text-left px-3 py-2 text-sm text-red-700 hover:bg-gray-50 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            className="px-3 py-1 text-sm rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page <= 1}
          >
            Previous
          </button>
          <span className="text-xs text-gray-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            className="px-3 py-1 text-sm rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page >= totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default UsersTable;

import React, { useEffect, useState } from 'react';
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Modal from '../../Modal';
import { adminUserService, type AdminUser, type AdminUserRole, type GetUsersParams, type UpsertUserPayload } from '../../../services/adminUser.service';
import UsersTable from './UsersTable';
import UserFormDialog from './UserFormDialog';
import UserDetailDrawer from './UserDetailDrawer';

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<AdminUserRole | ''>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

  const [showDetail, setShowDetail] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [resettingPasswordUser, setResettingPasswordUser] = useState<AdminUser | null>(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const fetchUsers = async (params?: Partial<GetUsersParams>) => {
    setIsLoading(true);
    setError(null);
    const query: GetUsersParams = {
      page,
      limit,
      search: search.trim() || undefined,
      role: roleFilter || undefined,
      ...params,
    };

    const response = await adminUserService.getUsers(query);
    if (response.status === 'success') {
      setUsers(response.data.users || []);
      setTotal(response.data.total ?? response.data.users?.length ?? 0);
      setPage(response.data.page ?? query.page ?? 1);
    } else {
      setError(response.message || 'Failed to load users');
    }
    setIsLoading(false);
  };

  useEffect(() => {
    void fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    void fetchUsers({ page: 1 });
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as AdminUserRole | '';
    setRoleFilter(value);
    setPage(1);
    void fetchUsers({ page: 1, role: value || undefined });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage === page) return;
    setPage(newPage);
    void fetchUsers({ page: newPage });
  };

  const openCreateUser = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const openEditUser = (user: AdminUser) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const openUserDetails = (user: AdminUser) => {
    setSelectedUser(user);
    setShowDetail(true);
  };

  const confirmDeleteUser = (user: AdminUser) => {
    setDeletingUser(user);
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    setIsDeleting(true);
    const response = await adminUserService.deleteUser(deletingUser.id);
    if (response.status === 'success') {
      await fetchUsers();
      setDeletingUser(null);
    } else {
      setError(response.message || 'Failed to delete user');
    }
    setIsDeleting(false);
  };

  const handleSubmitUser = async (payload: UpsertUserPayload, userId?: string) => {
    try {
      setModalError(null);
      const response = userId
        ? await adminUserService.updateUser(userId, payload)
        : await adminUserService.createUser(payload);

      if (response.status === 'success') {
        setShowForm(false);
        setEditingUser(null);
        await fetchUsers();
      } else {
        setModalError(response.message || 'Failed to save user');
        throw new Error(response.message || 'Failed to save user');
      }
    } catch (err: any) {
      setModalError(err.message || 'An error occurred while saving the user');
      throw err;
    }
  };

  const confirmResetPassword = (user: AdminUser) => {
    setResettingPasswordUser(user);
  };

  const handleResetPassword = async () => {
    if (!resettingPasswordUser) return;
    setIsResettingPassword(true);
    try {
      setError(null);
      const response = await adminUserService.resetUserPassword(resettingPasswordUser.id);
      if (response.status === 'success') {
        setError(`Password reset successfully for ${resettingPasswordUser.username}. New password: 12345678`);
        await fetchUsers();
        setResettingPasswordUser(null);
      } else {
        setError(response.message || 'Failed to reset password');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while resetting the password');
    }
    setIsResettingPassword(false);
  };


  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-6 space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600">Manage system users, roles, and permissions</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            type="button"
            onClick={openCreateUser}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add User
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-3" onSubmit={handleSearchSubmit}>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <select
            value={roleFilter}
            onChange={handleRoleChange}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="MANAGER">Manager</option>
            <option value="HR">HR</option>
            <option value="EMPLOYEE">Employee</option>
          </select>
          <div className="flex items-center justify-end">
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </form>
      </div>

      <UsersTable
        users={users}
        isLoading={isLoading}
        error={error}
        page={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        onViewDetails={openUserDetails}
        onEdit={openEditUser}
        onDelete={confirmDeleteUser}
        onResetPassword={confirmResetPassword}
      />

      <UserFormDialog
        isOpen={showForm}
        onClose={() => { 
          setShowForm(false); 
          setEditingUser(null);
          setModalError(null);
        }}
        onSubmit={handleSubmitUser}
        editingUser={editingUser}
        error={modalError}
      />

      <UserDetailDrawer
        isOpen={showDetail}
        onClose={() => { setShowDetail(false); setSelectedUser(null); }}
        user={selectedUser}
      />

      <Modal
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        title="Delete User"
        description={deletingUser ? `Are you sure you want to delete ${deletingUser.username}? This action cannot be undone.` : ''}
        type="warning"
        size="sm"
        actions={[
          {
            label: 'Cancel',
            onClick: () => setDeletingUser(null),
            variant: 'secondary',
            disabled: isDeleting,
          },
          {
            label: 'Delete',
            onClick: () => { void handleDeleteUser(); },
            variant: 'danger',
            loading: isDeleting,
          },
        ]}
      />

      <Modal
        isOpen={!!resettingPasswordUser}
        onClose={() => setResettingPasswordUser(null)}
        title="Reset Password"
        description={resettingPasswordUser ? `${resettingPasswordUser.username}'s password will be set to "12345678".` : ''}
        type="confirmation"
        size="sm"
        actions={[
          {
            label: 'Cancel',
            onClick: () => setResettingPasswordUser(null),
            variant: 'secondary',
            disabled: isResettingPassword,
          },
          {
            label: 'Reset Password',
            onClick: () => { void handleResetPassword(); },
            variant: 'primary',
            loading: isResettingPassword,
          },
        ]}
      />
    </div>
  );
};

export default AdminUsersPage;

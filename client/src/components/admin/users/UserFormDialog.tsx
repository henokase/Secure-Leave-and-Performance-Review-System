import React, { useEffect, useState } from 'react';
import Modal from '../../Modal';
import { type AdminUser, type AdminUserRole, type AdminUserClearance, type UpsertUserPayload } from '../../../services/adminUser.service';

interface UserFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: UpsertUserPayload, userId?: string) => Promise<void> | void;
  editingUser: AdminUser | null;
  error?: string | null;
}

const UserFormDialog: React.FC<UserFormDialogProps> = ({ isOpen, onClose, onSubmit, editingUser, error: propError }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminUserRole>('EMPLOYEE');
  const [department, setDepartment] = useState('Engineering');
  const [clearance, setClearance] = useState<AdminUserClearance>('PUBLIC');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingUser) {
      setUsername(editingUser.username || '');
      setEmail(editingUser.email || '');
      setRole(editingUser.role);
      setDepartment(editingUser.department || 'Engineering');
      setClearance(editingUser.clearance || 'PUBLIC');
      setPassword('');
    } else if (isOpen) {
      setUsername('');
      setEmail('');
      setRole('EMPLOYEE');
      setDepartment('Engineering');
      setClearance('PUBLIC');
      setPassword('');
    }
    setError(null);
  }, [editingUser, isOpen]);

  const handleSubmit = async () => {
    // For create: require all fields including password
    // For edit: password not needed
    if (!username.trim() || !email.trim() || (!editingUser && !password.trim())) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const payload: UpsertUserPayload = {
      username: username.trim(),
      email: email.trim(),
      role,
      department: department || null,
      clearance: clearance || null,
    };

    // Only include password for new users
    if (!editingUser && password.trim()) {
      payload.password = password.trim();
    }

    try {
      await onSubmit(payload, editingUser?.id);
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving the user');
    }

    setIsSubmitting(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingUser ? 'Edit User' : 'Add User'}
      size="lg"
      actions={[
        {
          label: 'Cancel',
          onClick: onClose,
          variant: 'secondary',
          disabled: isSubmitting,
        },
        {
          label: editingUser ? 'Save Changes' : 'Create User',
          onClick: () => { void handleSubmit(); },
          variant: 'primary',
          loading: isSubmitting,
          disabled: !username.trim() || !email.trim() || (!editingUser ? !password.trim() : false),
        },
      ]}
    >
      <div className="space-y-4">
        {(error || propError) && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
            <span className="block sm:inline">{propError || error}</span>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminUserRole)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="HR">HR</option>
              <option value="EMPLOYEE">Employee</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="Engineering">Engineering</option>
              <option value="Sales">Sales</option>
              <option value="Marketing">Marketing</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Finance">Finance</option>
              <option value="Operations">Operations</option>
              <option value="Product">Product</option>
              <option value="Legal">Legal</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Clearance</label>
            <select
              value={clearance}
              onChange={(e) => setClearance(e.target.value as AdminUserClearance)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="PUBLIC">PUBLIC</option>
              <option value="INTERNAL">INTERNAL</option>
              <option value="CONFIDENTIAL">CONFIDENTIAL</option>
            </select>
          </div>
        </div>

        {!editingUser && (
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default UserFormDialog;

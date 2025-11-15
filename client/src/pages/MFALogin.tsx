import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

interface MFALoginLocationState {
  userId: string;
}

const MFALogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as MFALoginLocationState | null;
  const { verifyMFA, isLoading, error } = useAuthContext();

  const [code, setCode] = useState('');
  const [backupCode, setBackupCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  if (!state) {
    navigate('/login');
    return null;
  }

  const { userId } = state;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const response = await verifyMFA({
      userId,
      token: code,
      backupCode: backupCode || undefined,
    });

    if (!response || response.status === 'error') {
      setLocalError(response?.message || 'Failed to verify MFA');
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-3xl font-bold mb-4 text-center">Multi-Factor Authentication</h1>
      <p className="mb-4 text-gray-700 text-sm">
        Enter the 6-digit code from your authenticator app. If you do not have access to your app, you can use one
        of your one-time backup codes instead.
      </p>

      {(error || localError) && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error || localError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="code" className="block text-gray-700 font-medium mb-2">
            Code from authenticator app
          </label>
          <input
            id="code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter 6-digit code"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="backupCode" className="block text-gray-700 font-medium mb-2">
            Or a backup code
          </label>
          <input
            id="backupCode"
            type="text"
            value={backupCode}
            onChange={(e) => setBackupCode(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter a backup code (optional)"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isLoading ? 'Verifying...' : 'Verify and Login'}
        </button>
      </form>
    </div>
  );
};

export default MFALogin;

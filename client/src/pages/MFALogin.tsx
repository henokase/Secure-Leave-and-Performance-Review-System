import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

interface MFALoginLocationState {
  userId: string;
}

const MFALogin: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userId: userIdParam } = useParams<{ userId: string }>();
  const state = location.state as MFALoginLocationState | null;
  const { verifyMFA, isLoading, error } = useAuthContext();

  const [code, setCode] = useState('');
  const [backupCode, setBackupCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const userId = userIdParam || state?.userId;

  if (!userId) {
    navigate('/login');
    return null;
  }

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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-lg">
      <div className="mb-6 text-center space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">Multi-factor authentication</h1>
        <p className="text-xs text-slate-500">Step 2 of 2 · Verify with your authenticator app or a backup code.</p>
      </div>

      {(error || localError) && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error || localError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="code" className="block text-sm font-medium text-slate-700">
            Code from authenticator app
          </label>
          <input
            id="code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:border-blue-400"
            placeholder="Enter 6-digit code"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="backupCode" className="block text-sm font-medium text-slate-700">
            Or use a backup code
          </label>
          <input
            id="backupCode"
            type="text"
            value={backupCode}
            onChange={(e) => setBackupCode(e.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:border-blue-400"
            placeholder="Enter a backup code (optional)"
          />
          <p className="text-xs text-slate-500">
            Backup codes can each be used once if you lose access to your authenticator app.
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 disabled:opacity-60"
        >
          {isLoading ? 'Verifying…' : 'Verify and login'}
        </button>
      </form>
    </div>
  );
};

export default MFALogin;

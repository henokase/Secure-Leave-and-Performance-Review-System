import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

interface MFASetupLocationState {
  pendingId: string;
  qrCode: string;
  secret: string;
  backupCodes: string[];
  username?: string;
  email?: string;
}

const MFASetup: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { pendingId: pendingIdParam } = useParams<{ pendingId: string }>();
  const { getRegistrationMFASetup, isLoading } = useAuthContext();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);

  const state = location.state as MFASetupLocationState | null;
  const username = state?.username;
  const email = state?.email;
  const pendingId = pendingIdParam || state?.pendingId;

  useEffect(() => {
    if (!pendingId) {
      navigate('/register');
      return;
    }

    let isMounted = true;

    const loadSetup = async () => {
      const response = await getRegistrationMFASetup(pendingId);

      if (!response || response.status === 'error') {
        if (!isMounted) return;
        setError(response?.message || 'Failed to load MFA setup data');
        return;
      }

      if (!isMounted) return;

      const data = response.data as any;
      setQrCode(data.qrCode);
      setSecret(data.secret);
      setBackupCodes(data.backupCodes || []);
    };

    void loadSetup();

    return () => {
      isMounted = false;
    };
  }, [pendingId, navigate]);

  const handleDownloadCodes = () => {
    const blob = new Blob([
      `MFA Backup Codes for ${username || email || 'your account'}\n\n` +
        backupCodes.map((c) => `- ${c}`).join('\n'),
    ], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mfa-backup-codes.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/auth/mfa/setup/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pendingId, token: code }),
      });

      const data = await response.json();

      if (!response.ok || data.status === 'error') {
        setError(data.message || 'Failed to complete MFA setup');
        return;
      }

      // On success, redirect to login
      navigate('/login');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to complete MFA setup';
      setError(msg);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-lg">
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Set up multi-factor authentication</h1>
          <p className="text-xs text-slate-500">
            Scan the QR code, save your backup codes, then confirm with a 6-digit code from your authenticator app.
          </p>
        </div>
        <span className="mt-1 inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-700">
          Step 2 of 2 · Security setup
        </span>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col items-center">
            {qrCode && (
              <img src={qrCode} alt="MFA QR Code" className="mb-3 w-40 h-40 object-contain" />
            )}
            <p className="text-xs text-slate-600 text-center">
              Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.), or use the secret
              below.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-700 mb-1">Secret key</p>
            <p className="break-all font-mono text-xs text-slate-900">{secret}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-700 mb-1">Backup codes</p>
            <p className="text-xs text-slate-600 mb-2">
              Store these backup codes in a safe place. Each code can be used once if you lose access to your
              authenticator app.
            </p>
            <ul className="mb-3 list-none space-y-1 text-xs font-mono text-slate-900">
              {backupCodes.map((code) => (
                <li key={code} className="rounded border border-slate-300 bg-white px-2 py-1">
                  {code}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={handleDownloadCodes}
              className="text-xs font-medium text-blue-600 hover:text-blue-500"
            >
              Download backup codes
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="code" className="block text-sm font-medium text-slate-700">
                Verification code from authenticator app
              </label>
              <input
                id="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:border-blue-400"
                placeholder="Enter 6-digit code"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 disabled:opacity-60"
            >
              {isLoading ? 'Verifying…' : 'Complete setup'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MFASetup;

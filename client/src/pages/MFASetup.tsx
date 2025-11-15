import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
  const state = location.state as MFASetupLocationState | null;
  const { isLoading } = useAuthContext();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!state) {
    // If we don't have setup data, send the user back to registration
    navigate('/register');
    return null;
  }

  const { pendingId, qrCode, secret, backupCodes, username, email } = state;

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
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-3xl font-bold mb-4 text-center">Set up Multi-Factor Authentication</h1>
      <p className="mb-4 text-gray-700">
        Scan the QR code below with your authenticator app (e.g., Google Authenticator, Authy), or
        enter the secret key manually. Then enter the 6-digit code from your app to complete setup.
      </p>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="mb-4 flex flex-col items-center">
        <img src={qrCode} alt="MFA QR Code" className="mb-2" />
        <p className="text-sm text-gray-600 break-all">
          Secret: <span className="font-mono">{secret}</span>
        </p>
      </div>

      <div className="mb-4">
        <h2 className="font-semibold mb-2">Backup Codes</h2>
        <p className="text-sm text-gray-700 mb-2">
          Store these backup codes in a safe place. Each code can be used once if you lose access to your
          authenticator app.
        </p>
        <ul className="mb-2 list-disc list-inside text-sm font-mono">
          {backupCodes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <button
          type="button"
          onClick={handleDownloadCodes}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          Download backup codes
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4">
        <div className="mb-4">
          <label htmlFor="code" className="block text-gray-700 font-medium mb-2">
            Verification code from authenticator app
          </label>
          <input
            id="code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter 6-digit code"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isLoading ? 'Verifying...' : 'Complete Setup'}
        </button>
      </form>
    </div>
  );
};

export default MFASetup;

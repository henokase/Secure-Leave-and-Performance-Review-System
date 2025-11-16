import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

const INITIAL_DELAY_SECONDS = 20;

const VerifyEmail: React.FC = () => {
  const { pendingId: pendingIdParam } = useParams<{ pendingId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyRegistrationEmailOTP, resendRegistrationEmailOTP, isLoading, error } = useAuthContext();

  const pendingId = pendingIdParam;
  const [otp, setOtp] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [delay, setDelay] = useState<number>(INITIAL_DELAY_SECONDS);
  const [remaining, setRemaining] = useState<number>(INITIAL_DELAY_SECONDS);
  const [canResend, setCanResend] = useState<boolean>(false);

  useEffect(() => {
    if (!pendingId) {
      navigate('/register');
      return;
    }
  }, [pendingId, navigate]);

  useEffect(() => {
    setRemaining(delay);
    setCanResend(false);

    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [delay]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!pendingId) return;

    const response = await verifyRegistrationEmailOTP(pendingId, otp);

    if (!response || response.status === 'error') {
      setLocalError(response?.message || 'Failed to verify email');
      return;
    }

    navigate(`/mfa-setup/${pendingId}`, {
      state: {
        pendingId,
        // keep any state passed from registration if present
        ...(location.state || {}),
      },
    });
  };

  const handleResend = async () => {
    if (!pendingId || !canResend) return;

    const response = await resendRegistrationEmailOTP(pendingId);

    if (!response || response.status === 'error') {
      setLocalError(response?.message || 'Failed to resend code');
      return;
    }

    const nextDelay = delay * 2;
    setDelay(nextDelay);
  };

  const combinedError = localError || error;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-lg">
      <div className="mb-6 text-center space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">Verify your email</h1>
        <p className="text-xs text-slate-500">Step 2 of 3 · Enter the verification code we sent to your email.</p>
      </div>

      {combinedError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {combinedError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="otp" className="block text-sm font-medium text-slate-700">
            Verification code
          </label>
          <input
            id="otp"
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:border-blue-400"
            placeholder="Enter the 6-digit code"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 disabled:opacity-60"
        >
          {isLoading ? 'Verifying…' : 'Verify email'}
        </button>
      </form>

      <div className="mt-4 text-center text-xs text-slate-500 space-y-1">
        <p>Didn't receive the code?</p>
        <button
          type="button"
          onClick={handleResend}
          disabled={!canResend || isLoading}
          className="text-xs font-medium text-blue-600 hover:text-blue-500 disabled:opacity-50"
        >
          {canResend ? 'Resend code' : `You can resend in ${remaining}s`}
        </button>
      </div>
    </div>
  );
};

export default VerifyEmail;

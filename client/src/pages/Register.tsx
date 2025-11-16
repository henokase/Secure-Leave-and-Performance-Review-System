import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

declare global {
  interface Window {
    grecaptcha: any;
  }
}

const Register: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { register, isLoading, error } = useAuthContext();
  const navigate = useNavigate();
  const recaptchaRef = useRef<HTMLDivElement | null>(null);
  const recaptchaWidgetIdRef = useRef<number | null>(null);

  // Ensure reCAPTCHA widget is rendered whenever this page is shown
  useEffect(() => {
    const renderRecaptcha = () => {
      if (!recaptchaRef.current) return;
      if (typeof window.grecaptcha === 'undefined') {
        console.warn('reCAPTCHA not loaded. Make sure the script is included in index.html');
        return;
      }

      // Avoid double-rendering into the same container
      if ((recaptchaRef.current as any).hasChildNodes()) {
        return;
      }

      const widgetId = window.grecaptcha.render(recaptchaRef.current, {
        sitekey: '6LfGrAwsAAAAAM_xYwdRTyGvyCMlaC2xK7DtHbGB',
      });
      recaptchaWidgetIdRef.current = widgetId;

    };

    // Try immediately, then fall back to polling if the script is still loading
    if (typeof window.grecaptcha !== 'undefined' && window.grecaptcha.render) {
      renderRecaptcha();
    } else {
      const timer = setInterval(() => {
        if (typeof window.grecaptcha !== 'undefined' && window.grecaptcha.render) {
          renderRecaptcha();
          clearInterval(timer);
        }
      }, 500);

      return () => clearInterval(timer);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    
    if (typeof window.grecaptcha === 'undefined') {
      alert('reCAPTCHA is not loaded. Please refresh the page and try again.');
      return;
    }
    
    // Get reCAPTCHA response for this widget
    const widgetId = recaptchaWidgetIdRef.current;
    const recaptchaResponse = widgetId !== null
      ? window.grecaptcha.getResponse(widgetId)
      : window.grecaptcha.getResponse();
    
    if (!recaptchaResponse) {
      alert('Please complete the reCAPTCHA');
      return;
    }
    
    const response = await register({ username, email, password, recaptchaResponse });

    // Only reset reCAPTCHA if registration was not successful.
    // When registration succeeds we immediately navigate away, and trying to
    // reset after unmount can cause "No reCAPTCHA clients exist" errors.
    if (!response || response.status === 'error') {
      if (typeof window.grecaptcha !== 'undefined' && typeof window.grecaptcha.reset === 'function') {
        try {
          if (recaptchaWidgetIdRef.current !== null) {
            window.grecaptcha.reset(recaptchaWidgetIdRef.current);
          } else {
            window.grecaptcha.reset();
          }
        } catch (err) {
          console.warn('Failed to reset reCAPTCHA widget', err);
        }
      }
    }

    if (response && response.status === 'success') {
      const { pendingId } = response.data as any;
      navigate(`/verify-email/${pendingId}`, {
        state: {
          username,
          email,
        },
      });
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 md:p-8 shadow-xl shadow-slate-950/60 backdrop-blur">
      <div className="mb-6 text-center space-y-1">
        <h1 className="text-2xl font-semibold text-slate-50">Create your account</h1>
        <p className="text-xs text-slate-400">Step 1 of 2 · Account details</p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="username" className="block text-sm font-medium text-slate-200">
            Username
          </label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Choose a username"
            required
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-medium text-slate-200">
            Email
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="you@company.com"
            required
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-sm font-medium text-slate-200">
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Create a strong password"
            required
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-200">
            Confirm password
          </label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Re-enter your password"
            required
          />
        </div>

        <div className="space-y-2 text-xs text-slate-400">
          <div
            ref={recaptchaRef}
            className="g-recaptcha"
            data-sitekey="6LfGrAwsAAAAAM_xYwdRTyGvyCMlaC2xK7DtHbGB"
          ></div>
          <p>
            This site is protected by reCAPTCHA and the Google Privacy Policy and Terms of Service apply.
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-60"
        >
          {isLoading ? 'Registering…' : 'Verify email'}
        </button>
      </form>

      <div className="mt-4 text-center text-xs text-slate-400">
        <span>Already have an account?</span>{' '}
        <Link to="/login" className="font-medium text-blue-400 hover:text-blue-300">
          Login
        </Link>
      </div>
    </div>
  );
};

export default Register;
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

declare global {
  interface Window {
    grecaptcha: any;
  }
}

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useAuthContext();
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
    
    // Check if reCAPTCHA is available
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
    
    const response = await login({ username, password, recaptchaResponse });
    
    // Reset reCAPTCHA after submission (only if the widget still exists)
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
    
    if (response && response.status === 'success') {
      if (response.data?.requiresMFA) {
        const userId = (response.data as any).userId || (response.data as any).user?.id;
        navigate(`/login/otp/${userId}`, { state: { userId } });
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-lg">
      <div className="mb-6 text-center space-y-1">
        <h1 className="text-2xl font-semibold text-slate-900">Sign in to your account</h1>
        <p className="text-xs text-slate-500">Access your dashboard, leave requests, and performance reviews.</p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="username" className="block text-sm font-medium text-slate-700">
            Username or Email
          </label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:border-blue-400"
            placeholder="Enter your username or email"
            required
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:border-blue-400"
            placeholder="Enter your password"
            required
          />
        </div>

        <div className="space-y-2 text-xs text-slate-500">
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
          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 disabled:opacity-60"
        >
          {isLoading ? 'Logging in…' : 'Login'}
        </button>
      </form>

      <div className="mt-4 text-center text-xs text-slate-500">
        <span>Don't have an account?</span>{' '}
        <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
          Register
        </Link>
      </div>
    </div>
  );
};

export default Login;
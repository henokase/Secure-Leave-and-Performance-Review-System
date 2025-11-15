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
  const recaptchaRef = useRef(null);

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

      window.grecaptcha.render(recaptchaRef.current, {
        sitekey: '6LfGrAwsAAAAAM_xYwdRTyGvyCMlaC2xK7DtHbGB',
      });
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
    
    // Get reCAPTCHA response
    const recaptchaResponse = window.grecaptcha.getResponse();
    
    if (!recaptchaResponse) {
      alert('Please complete the reCAPTCHA');
      return;
    }
    
    const response = await login({ username, password, recaptchaResponse });
    
    // Reset reCAPTCHA after submission
    window.grecaptcha.reset();
    
    if (response && response.status === 'success') {
      if (response.data?.requiresMFA) {
        const userId = (response.data as any).userId || (response.data as any).user?.id;
        navigate('/mfa-login', { state: { userId } });
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-3xl font-bold mb-6 text-center">Login</h1>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="username" className="block text-gray-700 font-medium mb-2">
            Username or Email
          </label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your username or email"
            required
          />
        </div>
        <div className="mb-6">
          <label htmlFor="password" className="block text-gray-700 font-medium mb-2">
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your password"
            required
          />
        </div>
        
        {/* reCAPTCHA widget */}
        <div className="mb-6">
          <div 
            ref={recaptchaRef}
            className="g-recaptcha" 
            data-sitekey="6LfGrAwsAAAAAM_xYwdRTyGvyCMlaC2xK7DtHbGB"
          ></div>
          <p className="text-sm text-gray-500 mt-2">
            This site is protected by reCAPTCHA and the Google Privacy Policy and Terms of Service apply.
          </p>
        </div>
        
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <div className="mt-4 text-center">
        <Link to="/register" className="text-blue-600 hover:text-blue-800">
          Don't have an account? Register
        </Link>
      </div>
    </div>
  );
};

export default Login;
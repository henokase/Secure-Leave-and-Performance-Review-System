import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import HomePage from './pages/HomePage';
import MFASetup from './pages/MFASetup';
import MFALogin from './pages/MFALogin';
import VerifyEmail from './pages/VerifyEmail';
import LoginEmailOtp from './pages/LoginEmailOtp';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/verify-email/:pendingId"
          element={
            <PublicRoute>
              <VerifyEmail />
            </PublicRoute>
          }
        />
        <Route
          path="/login/otp/:userId"
          element={
            <PublicRoute>
              <LoginEmailOtp />
            </PublicRoute>
          }
        />
        <Route
          path="/mfa-setup/:pendingId"
          element={
            <PublicRoute>
              <MFASetup />
            </PublicRoute>
          }
        />
        <Route
          path="/mfa-login/:userId"
          element={
            <PublicRoute>
              <MFALogin />
            </PublicRoute>
          }
        />
      </Routes>
    </Layout>
  );
}

export default App;
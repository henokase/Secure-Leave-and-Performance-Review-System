import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import HomePage from './pages/HomePage';
import MFASetup from './pages/MFASetup';
import MFALogin from './pages/MFALogin';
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
          path="/mfa-setup"
          element={
            <PublicRoute>
              <MFASetup />
            </PublicRoute>
          }
        />
        <Route
          path="/mfa-login"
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
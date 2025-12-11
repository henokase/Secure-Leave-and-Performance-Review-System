import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import AdminLayout from './components/admin/AdminLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import HomePage from './pages/HomePage';
import MFASetup from './pages/MFASetup';
import MFALogin from './pages/MFALogin';
import VerifyEmail from './pages/VerifyEmail';
import LoginEmailOtp from './pages/LoginEmailOtp';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import AdminRoute from './components/AdminRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import LeaveManagement from './pages/admin/LeaveManagement';
import ReviewManagement from './pages/admin/ReviewManagement';
// import SystemSettings from './pages/admin/SystemSettings';

// User Dashboard Components
import UserLayout from './components/UserLayout';
import Overview from './pages/user/Overview';
import MyLeaves from './pages/user/MyLeaves';
import MyReviews from './pages/user/MyReviews';
import Profile from './pages/user/Profile';
import ManageLeaves from './pages/user/ManageLeaves';
import ManageReviews from './pages/user/ManageReviews';
import SecurityAudit from './pages/admin/SecurityAudit';
import AdminLogsPage from './components/admin/logs/AdminLogsPage';

function App() {
  return (
    <Routes>
      {/* Admin Routes - Use AdminLayout for admin users */}
      <Route
        path="/admin/*"
        element={
          <AdminRoute>
            <AdminLayout>
              <Routes>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="logs" element={<AdminLogsPage />} />

                <Route path="leaves" element={<LeaveManagement />} />
                <Route path="reviews" element={<ReviewManagement />} />
                {/* <Route path="settings" element={<SystemSettings />} /> */}
                <Route path="security" element={<SecurityAudit />} />
              </Routes>
            </AdminLayout>
          </AdminRoute>
        }
      />

      {/* User Dashboard Routes - Use UserLayout for authenticated users */}
      <Route
        path="/dashboard/*"
        element={
          <ProtectedRoute>
            <UserLayout>
              <Routes>
                <Route index element={<Overview />} />
                <Route path="leaves" element={<MyLeaves />} />
                <Route path="reviews" element={<MyReviews />} />
                <Route path="profile" element={<Profile />} />
                <Route path="manage-leaves" element={<ManageLeaves />} />
                <Route path="manage-reviews" element={<ManageReviews />} />
              </Routes>
            </UserLayout>
          </ProtectedRoute>
        }
      />

      {/* Regular User Routes - Use Layout for non-admin users */}
      <Route
        path="/*"
        element={
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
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
        }
      />
    </Routes>
  );
}

export default App;
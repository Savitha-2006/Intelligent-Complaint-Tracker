import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

import Navbar from './components/layout/Navbar';
import LoadingSpinner from './components/common/LoadingSpinner';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import UserDashboard from './pages/user/UserDashboard';
import SubmitComplaint from './pages/user/SubmitComplaint';
import ComplaintDetail from './pages/ComplaintDetail';
import ManagementDashboard from './pages/management/ManagementDashboard';
import AllComplaints from './pages/management/AllComplaints';
import ComplaintManage from './pages/management/ComplaintManage';
import Analytics from './pages/management/Analytics';
import RaiseComplaint from './pages/management/RaiseComplaint';
import Profile from './pages/Profile';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />

      {/* Protected routes */}
      <Route path="/" element={
        <PrivateRoute>
          {user?.role === 'user'
            ? <Navigate to="/dashboard" replace />
            : user?.role === 'admin'
            ? <Navigate to="/management/raise-complaint" replace />
            : <Navigate to="/management" replace />}
        </PrivateRoute>
      } />

      {/* User routes */}
      <Route path="/dashboard" element={<PrivateRoute roles={['user']}><UserDashboard /></PrivateRoute>} />
      <Route path="/submit" element={<PrivateRoute roles={['user']}><SubmitComplaint /></PrivateRoute>} />

      {/* Shared routes */}
      <Route path="/complaints/:id" element={
        <PrivateRoute>
          {user?.role === 'user' ? <ComplaintDetail /> : <ComplaintManage />}
        </PrivateRoute>
      } />
      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

      {/* Management routes — staff only */}
      <Route path="/management" element={<PrivateRoute roles={['staff']}><ManagementDashboard /></PrivateRoute>} />
      <Route path="/management/complaints" element={<PrivateRoute roles={['staff']}><AllComplaints /></PrivateRoute>} />
      <Route path="/management/analytics" element={<PrivateRoute roles={['admin', 'staff']}><Analytics /></PrivateRoute>} />
      <Route path="/management/raise-complaint" element={<PrivateRoute roles={['admin', 'staff']}><RaiseComplaint /></PrivateRoute>} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <div className="min-h-screen bg-black">
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: { background: '#111', color: '#f0e6c8', boxShadow: '0 4px 12px rgba(0,0,0,0.6)', border: '1px solid rgba(212,160,23,0.2)' },
                success: { iconTheme: { primary: '#d4a017', secondary: '#111' } },
                error: { iconTheme: { primary: '#ef4444', secondary: '#111' } },
              }}
            />
            <AuthenticatedLayout />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

function AuthenticatedLayout() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <AppRoutes />
    </>
  );
}

export default App;

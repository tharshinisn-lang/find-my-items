import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ItemFoundSuccessPage from './pages/ItemFoundSuccessPage';
import { getCurrentSession, logoutUser } from './utils/storage';

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

/**
 * Root application router:
 * - First-time or logged-out users land on /login and cannot access /dashboard or /found/:id.
 * - Returning users with a valid saved session go directly to /dashboard.
 */
export default function App() {
  const [user, setUser] = useState(() => getCurrentSession());

  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route
          path="/"
          element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
        />

        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage onAuthSuccess={setUser} />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <DashboardPage
                key={user?.email}
                user={user}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/found/:id"
          element={
            <ProtectedRoute user={user}>
              <ItemFoundSuccessPage user={user} />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

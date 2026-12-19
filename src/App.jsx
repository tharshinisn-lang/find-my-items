import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AddItemPage from './pages/AddItemPage';
import MyItemsPage from './pages/MyItemsPage';
import StorageLocationsPage from './pages/StorageLocationsPage';
import ActivityHistoryPage from './pages/ActivityHistoryPage';
import LoginPage from './pages/LoginPage';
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
 * - Unauthenticated users land on /login.
 * - Authenticated users access the 5 main pages (Home, Add Items, My Items,
 *   Storage Locations, Activity History) plus the Item Found Success page.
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
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <LoginPage onAuthSuccess={setUser} />
            )
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute user={user}>
              <HomePage
                key={`home-${user?.email}`}
                user={user}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-item"
          element={
            <ProtectedRoute user={user}>
              <AddItemPage
                key={`add-${user?.email}`}
                user={user}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-items"
          element={
            <ProtectedRoute user={user}>
              <MyItemsPage
                key={`items-${user?.email}`}
                user={user}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/locations"
          element={
            <ProtectedRoute user={user}>
              <StorageLocationsPage
                key={`loc-${user?.email}`}
                user={user}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />

        <Route
          path="/activity"
          element={
            <ProtectedRoute user={user}>
              <ActivityHistoryPage
                key={`act-${user?.email}`}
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

        <Route path="/dashboard" element={<Navigate to="/" replace />} />
        <Route
          path="*"
          element={<Navigate to={user ? '/' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AddItemPage from './pages/AddItemPage';
import MyItemsPage from './pages/MyItemsPage';
import StorageLocationsPage from './pages/StorageLocationsPage';
import ActivityHistoryPage from './pages/ActivityHistoryPage';
import LoginPage from './pages/LoginPage';
import ItemFoundSuccessPage from './pages/ItemFoundSuccessPage';
import BrandLogo from './components/BrandLogo';
import {
  logoutFromFirebase,
  subscribeToAuthState,
} from './utils/firebaseAuth';

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

/**
 * Root application router backed by Firebase Authentication:
 * - Unauthenticated users land on /login and cannot access protected pages.
 * - Authenticated users access Home, Add Items, My Items, Storage Locations,
 *   Activity History, and Item Found Success.
 */
export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await logoutFromFirebase();
    setUser(null);
  };

  if (authLoading) {
    return (
      <main className="login-page">
        <div className="login-shell">
          <section className="login-card" style={{ alignItems: 'center', textAlign: 'center' }}>
            <BrandLogo size="lg" />
            <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
              Checking your Firebase session...
            </p>
          </section>
        </div>
      </main>
    );
  }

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
                key={`home-${user?.uid}`}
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
                key={`add-${user?.uid}`}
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
                key={`items-${user?.uid}`}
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
                key={`loc-${user?.uid}`}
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
                key={`act-${user?.uid}`}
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

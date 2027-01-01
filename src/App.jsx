import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AddItemPage from './pages/AddItemPage';
import MyItemsPage from './pages/MyItemsPage';
import StorageLocationsPage from './pages/StorageLocationsPage';
import ActivityHistoryPage from './pages/ActivityHistoryPage';
import LoginPage from './pages/LoginPage';
import ItemFoundSuccessPage from './pages/ItemFoundSuccessPage';

const DEFAULT_UI_USER = {
  uid: 'ui-workspace',
  email: 'user@findmyitems.app',
  name: '',
};

/**
 * Root application router in UI-only mode:
 * - Opens directly on the Home dashboard without a blocking login screen.
 * - Preserves all 5 main pages, Item Found Success, and Logout/Login UI preview.
 */
export default function App() {
  const [user, setUser] = useState(DEFAULT_UI_USER);

  const handleLogout = () => {
    setUser(null);
  };

  const activeUser = user || DEFAULT_UI_USER;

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
            <HomePage
              key={`home-${activeUser.uid}`}
              user={activeUser}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/add-item"
          element={
            <AddItemPage
              key={`add-${activeUser.uid}`}
              user={activeUser}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/my-items"
          element={
            <MyItemsPage
              key={`items-${activeUser.uid}`}
              user={activeUser}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/locations"
          element={
            <StorageLocationsPage
              key={`loc-${activeUser.uid}`}
              user={activeUser}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/activity"
          element={
            <ActivityHistoryPage
              key={`act-${activeUser.uid}`}
              user={activeUser}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/found/:id"
          element={<ItemFoundSuccessPage user={activeUser} />}
        />

        <Route path="/dashboard" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

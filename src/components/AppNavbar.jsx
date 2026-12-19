import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  PlusCircle,
  Package,
  MapPin,
  History,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/add-item', label: 'Add Items', icon: PlusCircle },
  { to: '/my-items', label: 'My Items', icon: Package },
  { to: '/locations', label: 'Storage Locations', icon: MapPin },
  { to: '/activity', label: 'Activity History', icon: History },
];

/**
 * Main navigation bar containing the 5 primary FIND MY ITEMS pages,
 * logged-in user Email ID, and Logout button.
 */
export default function AppNavbar({ user, onLogout }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const userInitial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  const handleLogoutClick = () => {
    setMenuOpen(false);
    onLogout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink
          to="/"
          className="navbar-brand-link"
          onClick={() => setMenuOpen(false)}
        >
          <BrandLogo showSubtitle={false} />
        </NavLink>

        <nav className="app-nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `app-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <div className="user-pill" title={`Logged in as ${user?.email}`}>
            <span className="user-avatar">{userInitial}</span>
            <span className="user-pill-email">{user?.email}</span>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-nav-sm"
            onClick={handleLogoutClick}
          >
            <LogOut size={15} />
            Logout
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-nav-drawer">
          <nav className="mobile-nav-list" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `mobile-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mobile-nav-footer">
            <div className="user-pill" style={{ width: 'fit-content' }}>
              <span className="user-avatar">{userInitial}</span>
              <span style={{ fontSize: '0.88rem' }}>{user?.email}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={handleLogoutClick}
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

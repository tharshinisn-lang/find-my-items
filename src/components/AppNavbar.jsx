import { useEffect, useState } from 'react';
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
 * Sticky compact top navigation bar containing the 5 primary routes,
 * authenticated user email indicator, Logout button, and responsive mobile drawer.
 */
export default function AppNavbar({ user, onLogout }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const userInitial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleLogoutClick = async () => {
    setMenuOpen(false);
    await onLogout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink
          to="/"
          className="navbar-brand-link"
          onClick={() => setMenuOpen(false)}
          title="Go to Find My Items Home"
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
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <div className="user-pill" title={`Signed in as ${user?.email || 'User'}`}>
            <span className="user-avatar" aria-hidden="true">
              {userInitial}
            </span>
            <span className="user-pill-email">{user?.email}</span>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-nav-sm"
            onClick={handleLogoutClick}
            title="Sign out of your account"
          >
            <LogOut size={15} aria-hidden="true" />
            <span>Logout</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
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
                  <Icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mobile-nav-footer">
            <div className="user-pill" style={{ width: 'fit-content', maxWidth: '100%' }}>
              <span className="user-avatar" aria-hidden="true">
                {userInitial}
              </span>
              <span className="user-pill-email" style={{ maxWidth: '240px' }}>
                {user?.email}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={handleLogoutClick}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

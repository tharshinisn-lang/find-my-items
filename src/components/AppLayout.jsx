import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  PlusCircle,
  Package,
  MapPin,
  History,
  LogOut,
  Menu,
  X,
  Bell,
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
 * Shared SaaS shell with fixed left navigation sidebar, sticky top utility bar
 * (activity bell, logged-in user email & avatar), and responsive mobile drawer.
 */
export default function AppLayout({ user, onLogout, hasRecentActivity = false, children }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userInitial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  const handleLogoutClick = async () => {
    setSidebarOpen(false);
    await onLogout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop sidebar-backdrop--open"
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`app-sidebar ${sidebarOpen ? 'app-sidebar--open' : ''}`}
        aria-label="Sidebar navigation"
      >
        <div className="sidebar-top">
          <Link
            to="/"
            className="sidebar-brand-link"
            onClick={() => setSidebarOpen(false)}
            title="Find My Items Home"
          >
            <BrandLogo showSubtitle={false} />
          </Link>

          <nav className="sidebar-nav" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `sidebar-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-pin-art" aria-hidden="true">
            <svg width="78" height="44" viewBox="0 0 78 44" fill="none">
              <path
                d="M10 35C22 25 32 39 46 28C54 22 61 23 68 30"
                stroke="#93C5FD"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <path
                d="M39 6C33.477 6 29 10.477 29 16C29 22.8 39 33 39 33C39 33 49 22.8 49 16C49 10.477 44.523 6 39 6Z"
                fill="#1D7AFC"
              />
              <circle cx="39" cy="16" r="4" fill="#FFFFFF" />
            </svg>
            <span>Track every storage spot</span>
          </div>

          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogoutClick}
            title="Sign out of your account"
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="app-main-wrap">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={19} /> : <Menu size={19} />}
            </button>

            <Link to="/" className="topbar-mobile-brand">
              <BrandLogo showSubtitle={false} />
            </Link>
          </div>

          <div className="topbar-right">
            <Link
              to="/activity"
              className="topbar-bell-btn"
              aria-label="View activity history"
              title="Activity History"
            >
              <Bell size={17} aria-hidden="true" />
              {hasRecentActivity && <span className="topbar-bell-dot" aria-hidden="true" />}
            </Link>

            <span className="topbar-user-divider" aria-hidden="true" />

            <div className="topbar-user-pill" title={`Signed in as ${user?.email || 'User'}`}>
              <span className="topbar-user-email">{user?.email}</span>
              <span className="user-avatar" aria-hidden="true">
                {userInitial}
              </span>
            </div>
          </div>
        </header>

        <main className="dashboard-container">{children}</main>
      </div>
    </div>
  );
}

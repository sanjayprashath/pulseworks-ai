import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import TopBanner from '../components/TopBanner';
import { useAuth } from '../context/AuthContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const initials = (user?.name || user?.email || 'U')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <TopBanner />
      <header className="navbar">
        <div className="navbar-brand">
          <span>PulseWorks AI</span>
        </div>

        <div className="navbar-search">
          <input
            type="search"
            className="form-control"
            placeholder="Search tasks..."
            aria-label="Search tasks"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="navbar-user">
          <div className="avatar" title={user?.email}>
            {initials}
          </div>
          <div style={{ fontSize: '0.85rem' }}>
            <div style={{ fontWeight: 600 }}>{user?.name || user?.email}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{user?.role}</div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <div className="app-body">
        <nav className="sidebar" aria-label="Main navigation">
          <NavLink
            to="/tasks"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            Tasks
          </NavLink>
          <NavLink
            to="/analytics"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            Analytics
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            Settings
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              Admin
            </NavLink>
          )}
        </nav>

        <main className="main-content">
          <Outlet context={{ searchQuery }} />
        </main>
      </div>
    </div>
  );
}

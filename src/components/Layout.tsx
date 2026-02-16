import { Outlet, NavLink } from 'react-router-dom';
import './Layout.css';
import { useApp } from '@/context/AppContext';

export function Layout() {
  const { user, currentLocation, setCurrentLocation, authorizedLocations } = useApp();

  return (
    <div className="layout">
      <header className="header">
        <div className="header-brand">BRSA Tac</div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Dashboard
          </NavLink>
          <NavLink to="/streams" className={({ isActive }) => (isActive ? 'active' : '')}>
            Streams
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => (isActive ? 'active' : '')}>
            Settings
          </NavLink>
        </nav>
        <div className="header-meta">
          <span className="clearance-badge">{user.clearance}</span>
          <span className="location-badge">{currentLocation ?? '—'}</span>
        </div>
      </header>

      <aside className="location-sidebar">
        <span className="label">Access Zone</span>
        <select
          value={currentLocation ?? ''}
          onChange={(e) => setCurrentLocation(e.target.value || null)}
          aria-label="Select authorized location"
        >
          <option value="">— Select location —</option>
          {authorizedLocations.map((loc) => (
            <option key={loc.id} value={loc.zoneId}>
              {loc.name} (max {loc.maxClassification})
            </option>
          ))}
        </select>
        <p className="hint">
          Physical location controls what data you can view. TS data requires SCIF.
        </p>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}

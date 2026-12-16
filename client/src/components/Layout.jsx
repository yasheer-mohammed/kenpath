import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="brand">Sweety</p>
          <p className="tagline">Blood glucose tracker</p>
        </div>
        <nav>
          <NavLink to="/" end>
            Readings
          </NavLink>
          <NavLink to="/reports">Reports</NavLink>
        </nav>
        <div className="user-box">
          <span>{user?.name}</span>
          <button type="button" className="secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}

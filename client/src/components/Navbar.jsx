import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="container">
        <NavLink to="/" className="navbar-brand" style={{ textDecoration: 'none' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          Sentinel
        </NavLink>

        {user && (
          <div className="navbar-links">
            <NavLink to="/dashboard">
              <span>My Reports</span>
            </NavLink>
            <NavLink to="/report/new">
              <span>+ New Report</span>
            </NavLink>
            {isAdmin && (
              <>
                <NavLink to="/admin">
                  <span>Admin</span>
                </NavLink>
                <NavLink to="/admin/analytics">
                  <span>Analytics</span>
                </NavLink>
              </>
            )}
            <button className="btn btn-outline btn-sm" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

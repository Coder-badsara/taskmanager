import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to="/dashboard" className="navbar__brand">
        TaskForge
      </Link>

      <nav className="navbar__links">
        {isAuthenticated && <NavLink to="/dashboard">Dashboard</NavLink>}
        {isAuthenticated && isAdmin && <NavLink to="/admin">Admin Panel</NavLink>}
      </nav>

      <div className="navbar__user">
        {user && (
          <div className="navbar__identity">
            <span>{user.name}</span>
            <span className={`role-pill role-${user.role}`}>{user.role}</span>
          </div>
        )}
        {isAuthenticated && (
          <button type="button" className="button button--ghost" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </header>
  );
}

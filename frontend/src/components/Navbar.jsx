import { NavLink, Link, useNavigate } from 'react-router-dom';
import { CheckSquare, LayoutDashboard, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <Link to="/" className="nav-brand">
            <span className="brand-mark">
              <CheckSquare size={18} />
            </span>
            <span>TaskFlow</span>
          </Link>

          <nav className="nav-links">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <LayoutDashboard size={16} />
              <span>Tasks</span>
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <User size={16} />
              <span>Profile</span>
            </NavLink>
          </nav>
        </div>

        <div className="navbar-right">
          <div className="user-chip">
            <span className="user-avatar">{initials}</span>
            <span className="user-name">{user?.name}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleLogout}
            title="Log out"
          >
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

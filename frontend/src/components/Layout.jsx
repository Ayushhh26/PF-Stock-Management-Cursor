import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/dashboard" className="logo">
            📈 Portfolio Manager
          </Link>
          <div className="nav-links">
            <Link
              to="/dashboard"
              className={isActive('/dashboard') ? 'active' : ''}
            >
              Dashboard
            </Link>
            <Link
              to="/portfolio"
              className={isActive('/portfolio') ? 'active' : ''}
            >
              Portfolio
            </Link>
            <Link
              to="/strategy"
              className={isActive('/strategy') ? 'active' : ''}
            >
              Strategy Analysis
            </Link>
            <Link
              to="/settings"
              className={isActive('/settings') ? 'active' : ''}
            >
              Settings
            </Link>
            <div className="user-menu">
              <span className="username">{user?.username}</span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="main-content">{children}</main>
    </div>
  );
};

export default Layout;

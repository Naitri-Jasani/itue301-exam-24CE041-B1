import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link
        to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
        className="nav-brand"
      >
        <span className="brand-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </span>
        <span className="brand-text">
          <span className="brand-title">MediSlot Clinic</span>
          <span className="brand-sub">Multi-Speciality Healthcare</span>
        </span>
      </Link>

      <div className="nav-links">
        {!token && (
          <Link to="/" className="nav-link">
            Portal Login
          </Link>
        )}

        {token && role !== 'doctor' && (
          <>
            <Link to="/book" className="nav-link">
              Book Appointment
            </Link>
            <Link to="/my-appointments" className="nav-link">
              My Appointments
            </Link>
          </>
        )}

        {token && role === 'doctor' && (
          <Link to="/doctor" className="nav-link">
            Doctor Panel
          </Link>
        )}

        {token && (
          <div className="nav-user">
            <span>{user?.name}</span>
            <span className="role-badge">{role}</span>
            <button type="button" onClick={handleLogout} className="btn btn-outline">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default NavBar;

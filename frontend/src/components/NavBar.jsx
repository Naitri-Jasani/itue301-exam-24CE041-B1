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
      <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="nav-brand">
        MediSlot
      </Link>

      <div className="nav-links">
        {!token && (
          <Link to="/" className="nav-link">
            Login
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

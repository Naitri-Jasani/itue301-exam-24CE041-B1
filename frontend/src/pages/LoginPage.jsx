import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  // mode: 'login' | 'patient-register' | 'doctor-register'
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [consultationFee, setConsultationFee] = useState('500');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      navigate(role === 'doctor' ? '/doctor' : '/book', { replace: true });
    }
  }, [token, role, navigate]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let endpoint = '/auth/login';
      let payload = { email, password };

      if (mode === 'patient-register') {
        endpoint = '/auth/register';
        payload = { name, email, password, phone };
      } else if (mode === 'doctor-register') {
        endpoint = '/doctors/register';
        payload = {
          name,
          email,
          password,
          phone,
          specialization,
          consultationFee: Number(consultationFee),
        };
      }

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Authentication failed');
        return;
      }

      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
    } catch {
      setError('Unable to reach server. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const headingMap = {
    login: 'Sign in to MediSlot',
    'patient-register': 'Patient Registration',
    'doctor-register': 'New Doctor Registration',
  };

  const subtitleMap = {
    login: 'Access your patient bookings or doctor consultation workspace.',
    'patient-register': 'Register as a patient to book in-person or video consultations.',
    'doctor-register': 'Onboard as a clinic specialist to receive patient bookings.',
  };

  return (
    <div className="auth-layout">
      <section className="clinic-hero">
        <span className="clinic-pill">MediSlot Multi-Speciality Care</span>
        <h1>Smart Clinic Scheduling for Patients &amp; Doctors</h1>
        <p>
          Book verified specialists without double-booked time slots, track consultation progress in
          real time, and choose between in-clinic or 20% discounted video visits.
        </p>

        <div className="clinic-features">
          <div className="clinic-feature-item">
            <strong>Conflict-Free Slot Locking</strong>
            Real-time verification prevents overlapping doctor appointments.
          </div>
          <div className="clinic-feature-item">
            <strong>In-Person &amp; Video Consultations</strong>
            Transparent fees with automatic 20% discount on video consultations.
          </div>
          <div className="clinic-feature-item">
            <strong>Doctor &amp; Patient Portals</strong>
            Dedicated registration for new patients and incoming clinic doctors.
          </div>
        </div>

        <div className="clinic-hours">
          Clinic Consultation Hours: <strong>09:00 AM – 12:30 PM</strong> (30-minute slots)
        </div>
      </section>

      <section className="card auth-card">
        <div className="mode-buttons" role="group" aria-label="Account actions">
          <button
            type="button"
            className={`mode-btn ${mode === 'login' ? 'active-login' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'patient-register' ? 'active-patient' : ''}`}
            onClick={() => switchMode('patient-register')}
          >
            Patient Registration
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'doctor-register' ? 'active-doctor' : ''}`}
            onClick={() => switchMode('doctor-register')}
          >
            Doctor Registration
          </button>
        </div>

        <h1>{headingMap[mode]}</h1>
        <p className="subtitle">{subtitleMap[mode]}</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode !== 'login' && (
            <div className="form-group">
              <label htmlFor="name">
                {mode === 'doctor-register' ? 'Doctor Full Name' : 'Patient Full Name'}
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={mode === 'doctor-register' ? 'Dr. Kavya Desai' : 'Enter full name'}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@medislot.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </div>

          {mode !== 'login' && (
            <div className="form-group">
              <label htmlFor="phone">Phone Number (10 digits)</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                pattern="\d{10}"
                required
              />
            </div>
          )}

          {mode === 'doctor-register' && (
            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="specialization">Specialization</label>
                <input
                  id="specialization"
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Pediatrics"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="consultationFee">Fee (₹100 – ₹5000)</label>
                <input
                  id="consultationFee"
                  type="number"
                  min="100"
                  max="5000"
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className={`btn ${
              mode === 'doctor-register'
                ? 'btn-dark'
                : mode === 'patient-register'
                ? 'btn-primary'
                : 'btn-accent'
            }`}
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : mode === 'patient-register'
              ? 'Register as Patient'
              : mode === 'doctor-register'
              ? 'Register as Doctor'
              : 'Login'}
          </button>
        </form>

        <div className="demo-box">
          <strong>Seeded Test Accounts:</strong>
          <div>Patient: patient@medislot.com / password123</div>
          <div>Doctor: doctor@medislot.com / password123</div>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      setDoctorsLoading(true);
      try {
        const response = await fetch(`${API_URL}/doctors`);
        const data = await response.json();
        if (response.ok && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
          const firstAvailable = data.doctors.find((d) => d.isAvailable) || data.doctors[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch {
        setError('Failed to load doctors list.');
      } finally {
        setDoctorsLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // Payable fee is derived during render from selected doctor and visit type
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedInfo(null);
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Could not book appointment');
        return;
      }

      setBookedInfo(data.appointment);
    } catch {
      setError('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>Book Consultation</h1>
      <p className="subtitle">
        Choose a clinic specialist, pick your preferred time slot, and confirm your visit
      </p>

      {doctorsLoading ? (
        <div className="card loading-box">Loading clinic specialists...</div>
      ) : (
        <div className="booking-layout">
          <section className="card">
            <h2>Our Specialists</h2>
            <p className="subtitle" style={{ marginBottom: '0.9rem' }}>
              Click any doctor below to select them for your appointment
            </p>
            <div className="specialists-list">
              {doctors.map((doc) => (
                <button
                  key={doc._id}
                  type="button"
                  onClick={() => setDoctorId(doc._id)}
                  className={`specialist-item ${doctorId === doc._id ? 'selected' : ''}`}
                >
                  <div>
                    <div className="specialist-name">{doc.name}</div>
                    <div className="specialist-spec">
                      {doc.specialization} · In-person ₹{doc.consultationFee} · Video ₹
                      {Math.round(doc.consultationFee * 0.8)}
                    </div>
                  </div>
                  <span className={`avail-badge ${doc.isAvailable ? 'avail-yes' : 'avail-no'}`}>
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>Appointment Details</h2>
            <p className="subtitle" style={{ marginBottom: '1rem' }}>
              Slots are confirmed instantly with zero double-booking
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            {bookedInfo && (
              <div className="alert alert-success">
                Appointment confirmed! Your appointment number is{' '}
                <strong>{bookedInfo.appointmentNo}</strong> (Payable fee: ₹{bookedInfo.fee}).{' '}
                <Link to="/my-appointments" style={{ color: '#15803d', fontWeight: 700 }}>
                  View My Appointments
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="doctor">Doctor</label>
                <select
                  id="doctor"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee}
                      {doc.isAvailable ? '' : ' • Unavailable'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="date">Date</label>
                  <input
                    id="date"
                    type="date"
                    min={getTodayDateString()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="timeSlot">Time Slot</label>
                  <select
                    id="timeSlot"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    required
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="visitType">Visit Type</label>
                <select
                  id="visitType"
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                  required
                >
                  <option value="in-person">In-Person Consultation (100% fee)</option>
                  <option value="video">Video Consultation (20% off)</option>
                </select>
              </div>

              <div className="fee-preview">
                <span>Payable fee: {payableFee !== null ? `₹${payableFee}` : '₹—'}</span>
                {visitType === 'video' && (
                  <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>20% Video Discount</span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting || !doctorId}
              >
                {submitting ? 'Confirming Slot...' : 'Confirm Appointment'}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default BookAppointmentPage;

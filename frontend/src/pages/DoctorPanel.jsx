import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function DoctorPanel() {
  const { role, token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [availMessage, setAvailMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
        }
      } catch {
        // Non-blocking for status placeholder
      }
    };
    if (role === 'doctor') {
      loadDoctors();
    }
  }, [role]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleToggleAvailability = async (doctor) => {
    setError('');
    setAvailMessage('');
    try {
      const response = await fetch(`${API_URL}/doctors/${doctor._id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Could not update doctor availability');
        return;
      }
      setDoctors((prev) =>
        prev.map((d) => (d._id === data.doctor._id ? data.doctor : d))
      );
      setAvailMessage(
        `${data.doctor.name} marked as ${
          data.doctor.isAvailable ? 'Available' : 'Unavailable'
        } (doctor cache invalidated).`
      );
    } catch {
      setError('Network error while toggling availability.');
    }
  };

  const handleAdvanceStatus = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setError('');

    try {
      const response = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Could not update appointment status');
        return;
      }
      setStatusMessage(
        `Appointment ${data.appointment.appointmentNo} moved to '${data.appointment.status}'.`
      );
      setAppointmentId('');
    } catch {
      setError('Network error while updating appointment status.');
    }
  };

  return (
    <div>
      <h1>Doctor Panel</h1>
      <p className="subtitle">
        Manage consultation progression and clinic doctor availability
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {statusMessage && <div className="alert alert-success">{statusMessage}</div>}
      {availMessage && <div className="alert alert-success">{availMessage}</div>}

      <div className="doctor-panel-grid">
        <section className="card">
          <h2>Consultation Status Progression</h2>
          <p className="subtitle">
            Move an appointment forward: booked → checked-in → in-consultation → completed.
          </p>

          <form onSubmit={handleAdvanceStatus}>
            <div className="form-group">
              <label htmlFor="appointmentId">Appointment ID</label>
              <input
                id="appointmentId"
                type="text"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                placeholder="Paste Appointment MongoDB _id"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Advance Next Status
            </button>
          </form>
        </section>

        <section className="card">
          <h2>Clinic Doctor Availability</h2>
          <p className="subtitle">
            Toggle availability to update booking eligibility and invalidate the doctor cache.
          </p>

          <div className="specialists-list">
            {doctors.map((doc) => (
              <div key={doc._id} className="specialist-item" style={{ cursor: 'default' }}>
                <div>
                  <div className="specialist-name">{doc.name}</div>
                  <div className="specialist-spec">
                    {doc.specialization} · ₹{doc.consultationFee}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className={`avail-badge ${doc.isAvailable ? 'avail-yes' : 'avail-no'}`}>
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                    onClick={() => handleToggleAvailability(doc)}
                  >
                    Toggle
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default DoctorPanel;

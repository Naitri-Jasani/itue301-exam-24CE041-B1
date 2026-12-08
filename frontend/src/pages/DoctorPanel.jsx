import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function DoctorPanel() {
  const { role, token } = useAuth();
  const [appointmentId, setAppointmentId] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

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
    <div className="card">
      <h1>Doctor Panel</h1>
      <p className="subtitle">
        Manage patient consultation progression (booked → checked-in → in-consultation → completed).
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {statusMessage && <div className="alert alert-success">{statusMessage}</div>}

      <form onSubmit={handleAdvanceStatus} style={{ maxWidth: '460px' }}>
        <div className="form-group">
          <label htmlFor="appointmentId">Appointment ID</label>
          <input
            id="appointmentId"
            type="text"
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            placeholder="Paste Appointment MongoDB _id to advance status"
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Advance Next Status
        </button>
      </form>
    </div>
  );
}

export default DoctorPanel;

// client/src/components/forms/AppointmentBookingForm.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api'; 

const AppointmentBookingForm = ({ onBookingSuccess }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    // Patient ID is usually required. For simplicity, staff will input it.
    patientId: '', // Staff can type this; Patient user will have it pre-filled
    doctorId: '',
    appointmentDate: new Date().toISOString().split('T')[0], // Today's date default
    appointmentTime: '09:00',
    reason: '',
  });
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  // Determine if the current user is staff (Admin/Receptionist)
  const isStaff = user && ['Admin', 'Receptionist'].includes(user.role);

  useEffect(() => {
    // Fetch list of doctors immediately to populate the dropdown
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      // Configuration with JWT token for security
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      
      // GET /api/doctors is protected but accessible by authenticated staff/admin
      const res = await axios.get(`${BASE_URL}/doctors`, config);
      setDoctors(res.data);
      if (res.data.length > 0) {
        setFormData(prev => ({ ...prev, doctorId: res.data[0].userId._id })); // Set default doctor
      }
    } catch (err) {
      console.error("Doctor Fetch Error:", err);
      // Expected Network Error locally
      setMessage("Error loading doctors. Check network or server data.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsError(false);

    try {
      const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` } };

      // NOTE: In a real system, patientId (string) needs to be converted to patient_ID (ObjectId)
      // We assume the input patientId is the MongoDB ObjectId for now.

      const appointmentData = {
        patient: formData.patientId, 
        doctor: formData.doctorId, 
        appointmentDate: formData.appointmentDate,
        appointmentTime: formData.appointmentTime,
        reason: formData.reason,
      };

      // POST to the protected API endpoint
      const response = await axios.post(`${BASE_URL}/appointments`, appointmentData, config);

      setMessage(`Appointment scheduled successfully! ID: ${response.data._id}`);
      if (onBookingSuccess) onBookingSuccess();

    } catch (err) {
      console.error("Booking Error:", err.response || err);
      setIsError(true);
      setMessage(err.response?.data?.message || 'Network Error: Check server connection or slot availability.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading booking form...</div>;

  return (
    <div style={{ padding: '20px', border: '1px solid #007bff', maxWidth: '500px', margin: '20px 0' }}>
      <h3>Book New Appointment</h3>
      
      {message && (
        <p style={{ color: isError ? 'red' : 'green', fontWeight: 'bold' }}>
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        {/* Patient ID Input (Hidden for Patient users, required for staff) */}
        {isStaff && (
          <div style={{ marginBottom: '10px' }}>
            <label>Patient MongoDB ID (For Staff Use):</label>
            <input type="text" name="patientId" value={formData.patientId} onChange={handleChange} required style={{ width: '100%', padding: '5px' }} />
          </div>
        )}

        {/* Doctor Selection */}
        <div style={{ marginBottom: '10px' }}>
          <label>Select Doctor:</label>
          <select name="doctorId" value={formData.doctorId} onChange={handleChange} required style={{ width: '100%', padding: '8px' }}>
            {doctors.length > 0 ? doctors.map(doc => (
              // The value should be the Doctor's MongoDB ID
              <option key={doc._id} value={doc._id}>Dr. {doc.name} - {doc.specialization}</option>
            )) : <option>No Doctors Available</option>}
          </select>
        </div>

        {/* Date and Time Selection */}
        <div style={{ marginBottom: '10px', display: 'flex', gap: '15px' }}>
          <div>
            <label>Date:</label>
            <input type="date" name="appointmentDate" value={formData.appointmentDate} onChange={handleChange} required />
          </div>
          <div>
            <label>Time:</label>
            <input type="time" name="appointmentTime" value={formData.appointmentTime} onChange={handleChange} required step="1800" /> {/* step=1800 for 30min intervals */}
          </div>
        </div>
        
        {/* Reason for Appointment */}
        <div style={{ marginBottom: '20px' }}>
          <label>Reason for Visit:</label>
          <textarea name="reason" value={formData.reason} onChange={handleChange} required style={{ width: '100%', padding: '5px' }} />
        </div>

        <button type="submit" disabled={loading} style={{ padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer' }}>
          {loading ? 'Scheduling...' : 'Schedule Appointment'}
        </button>
      </form>
    </div>
  );
};

export default AppointmentBookingForm;
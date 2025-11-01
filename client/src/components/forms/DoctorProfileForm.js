// client/src/components/forms/DoctorProfileForm.js

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorProfileForm = ({ onProfileSuccess }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    userId: '', // ID of the pre-registered User with role 'Doctor'
    name: '',
    specialization: '',
    licenseNumber: '',
    fee: 500,
    // Simple state for a single weekly schedule entry for demo
    scheduleDay: 'Monday',
    scheduleStartTime: '09:00',
    scheduleEndTime: '17:00',
    slotDuration: 30, // in minutes
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsError(false);

    try {
      // 1. Structure the schedule array as required by the backend schema
      const doctorData = {
        userId: formData.userId,
        name: formData.name,
        specialization: formData.specialization,
        licenseNumber: formData.licenseNumber,
        fee: parseFloat(formData.fee),
        // Send a simplified schedule (one recurring entry)
        schedule: [{
          day: formData.scheduleDay,
          startTime: formData.scheduleStartTime,
          endTime: formData.scheduleEndTime,
          slotDuration: parseInt(formData.slotDuration),
        }],
      };
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`, // Requires Admin role
        },
      };
      
      // 2. Post to the protected API endpoint
      const response = await axios.post(`${BASE_URL}/doctors`, doctorData, config);

      setMessage(`Doctor ${response.data.name} profile created successfully!`);
      if (onProfileSuccess) {
        onProfileSuccess(); 
      }

    } catch (err) {
      console.error("Profile Creation Error:", err.response || err);
      setIsError(true);
      setMessage(err.response?.data?.message || 'Network Error: Check server connection. (Did you register the User first?)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ddd', maxWidth: '600px', margin: '20px 0' }}>
      <h3>Create New Doctor Profile</h3>
      
      {message && (
        <p style={{ color: isError ? 'red' : 'green', fontWeight: 'bold' }}>
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <h4>User Link & Professional Details</h4>
        <div style={{ marginBottom: '10px' }}>
          <label>Linked User ID (Must be 'Doctor' role):</label>
          <input type="text" name="userId" value={formData.userId} onChange={handleChange} required style={{ width: '100%', padding: '5px' }} />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Full Name:</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required style={{ width: '100%', padding: '5px' }} />
        </div>
        <div style={{ marginBottom: '10px', display: 'flex', gap: '20px' }}>
          <div>
            <label>Specialization:</label>
            <input type="text" name="specialization" value={formData.specialization} onChange={handleChange} required />
          </div>
          <div>
            <label>License Number:</label>
            <input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleChange} required />
          </div>
        </div>

        <h4 style={{ marginTop: '20px' }}>Consultation & Schedule</h4>
        <div style={{ marginBottom: '10px', display: 'flex', gap: '20px' }}>
          <div>
            <label>Consultation Fee (₹):</label>
            <input type="number" name="fee" value={formData.fee} onChange={handleChange} required />
          </div>
          <div>
            <label>Slot Duration (min):</label>
            <input type="number" name="slotDuration" value={formData.slotDuration} onChange={handleChange} required />
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
            <label>Schedule Day:</label>
            <select name="scheduleDay" value={formData.scheduleDay} onChange={handleChange}>
                {DAYS.map(day => <option key={day} value={day}>{day}</option>)}
            </select>
            <label style={{marginLeft: '15px'}}>Start Time:</label>
            <input type="time" name="scheduleStartTime" value={formData.scheduleStartTime} onChange={handleChange} />
            <label style={{marginLeft: '15px'}}>End Time:</label>
            <input type="time" name="scheduleEndTime" value={formData.scheduleEndTime} onChange={handleChange} />
        </div>

        <button type="submit" disabled={loading} style={{ padding: '10px 15px', backgroundColor: '#e74c3c', color: 'white', border: 'none', cursor: 'pointer' }}>
          {loading ? 'Creating...' : 'Create Doctor Profile'}
        </button>
      </form>
    </div>
  );
};

export default DoctorProfileForm;
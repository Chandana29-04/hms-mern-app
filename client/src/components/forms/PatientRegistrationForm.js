// client/src/components/forms/PatientRegistrationForm.js

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api'; 

const PatientRegistrationForm = ({ onRegistrationSuccess }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    dateOfBirth: '',
    gender: 'Male', // Default value
    phone: '',
    address: '',
    initialDiagnosis: '', // Custom field for first entry in medical history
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
      // 1. Setup Request Configuration with JWT Token
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      // 2. Prepare Data for Backend
      // We send the data required by the Patient Schema
      const patientData = {
        name: formData.name,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        contact: {
          phone: formData.phone,
          address: formData.address,
        },
        // NOTE: The backend will generate the unique patientId
      };
      
      // 3. Post to the protected API endpoint (Requires Admin/Receptionist role)
      const response = await axios.post(`${BASE_URL}/patients`, patientData, config);

      setMessage(`Patient ${response.data.patientId} registered successfully!`);
      // Reset form and call success callback
      setFormData({ name: '', dateOfBirth: '', gender: 'Male', phone: '', address: '', initialDiagnosis: '' });
      
      if (onRegistrationSuccess) {
        onRegistrationSuccess(); 
      }

    } catch (err) {
      console.error("Registration Error:", err.response || err);
      setIsError(true);
      // The local network error will display the catch block below
      setMessage(err.response?.data?.message || 'Network Error: Check server connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ddd', maxWidth: '600px', margin: '20px 0' }}>
      <h3>Patient Admission Form</h3>
      
      {message && (
        <p style={{ color: isError ? 'red' : 'green', fontWeight: 'bold' }}>
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <div style={{ marginBottom: '10px' }}>
          <label>Full Name:</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} required style={{ width: '100%', padding: '5px' }} />
        </div>
        <div style={{ marginBottom: '10px', display: 'flex', gap: '20px' }}>
          <div>
            <label>Date of Birth:</label>
            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} required />
          </div>
          <div>
            <label>Gender:</label>
            <select name="gender" value={formData.gender} onChange={handleChange}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
        
        {/* Contact Info */}
        <div style={{ marginBottom: '10px' }}>
          <label>Phone:</label>
          <input type="text" name="phone" value={formData.phone} onChange={handleChange} style={{ width: '100%', padding: '5px' }} />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Address:</label>
          <textarea name="address" value={formData.address} onChange={handleChange} style={{ width: '100%', padding: '5px' }} />
        </div>
        
        {/* Initial Medical Note (Optional for Registration) */}
        <div style={{ marginBottom: '20px' }}>
          <label>Reason for Visit / Initial Note:</label>
          <textarea name="initialDiagnosis" value={formData.initialDiagnosis} onChange={handleChange} style={{ width: '100%', padding: '5px' }} />
        </div>

        <button type="submit" disabled={loading} style={{ padding: '10px 15px', backgroundColor: '#3498db', color: 'white', border: 'none', cursor: 'pointer' }}>
          {loading ? 'Registering...' : 'Register Patient'}
        </button>
      </form>
    </div>
  );
};

export default PatientRegistrationForm;
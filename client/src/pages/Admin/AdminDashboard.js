// client/src/pages/Admin/AdminDashboard.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

// Import the new form components
import PatientRegistrationForm from '../../components/forms/PatientRegistrationForm';
import DoctorProfileForm from '../../components/forms/DoctorProfileForm';

const BASE_URL = 'http://localhost:5000/api'; 

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [patientCount, setPatientCount] = useState(0);
  const [doctorList, setDoctorList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(null); // State to control which form is visible ('patient', 'doctor', or null)

  // This function fetches all initial dashboard data
  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      };

      // Fetch Patient Count & Doctor List
      const patientRes = await axios.get(`${BASE_URL}/patients`, config);
      setPatientCount(patientRes.data.length);
      const doctorRes = await axios.get(`${BASE_URL}/doctors`, config);
      setDoctorList(doctorRes.data);

    } catch (err) {
      console.error("API Fetch Error:", err.response || err);
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
        setError("Session expired or unauthorized. Logging out.");
        logout(); 
      } else {
        // This is the expected "Network Error"
        setError("Network Issue: Cannot connect to MongoDB/Server. Dashboard data is static.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.token) {
      fetchAdminData();
    }
    // We add user to dependency array to re-fetch if the user changes
  }, [user]); 

  // Function to re-fetch data after a form submission succeeds
  const handleRegistrationSuccess = () => {
      setShowForm(null); // Hide form after success
      fetchAdminData(); // Refresh the counts/lists
  }

  if (loading) {
    return <div style={{padding: '20px'}}>Loading Admin Dashboard...</div>;
  }

  const renderForm = () => {
      if (showForm === 'patient') {
          return <PatientRegistrationForm onRegistrationSuccess={handleRegistrationSuccess} />;
      }
      if (showForm === 'doctor') {
          return <DoctorProfileForm onProfileSuccess={handleRegistrationSuccess} />;
      }
      return null;
  }

  return (
    user && (
    <div className="dashboard-container" style={{ padding: '20px' }}>
      <h2>👋 Welcome, {user.username} ({user.role})</h2>
      <button onClick={logout} style={{ float: 'right' }}>Logout</button>
      
      {error && <p style={{ color: 'red', marginTop: '10px' }}>Error: {error}</p>}

      {/* Action Buttons to Toggle Forms */}
      <div style={{ margin: '20px 0' }}>
          <button 
              onClick={() => setShowForm('patient')}
              style={{ marginRight: '10px', padding: '10px' }}>
              + Register New Patient
          </button>
          <button 
              onClick={() => setShowForm('doctor')}
              style={{ padding: '10px' }}>
              + Create Doctor Profile
          </button>
          {showForm && (
              <button 
                  onClick={() => setShowForm(null)}
                  style={{ marginLeft: '20px', padding: '10px', backgroundColor: 'lightgray' }}>
                  Close Form
              </button>
          )}
      </div>

      {/* Conditional Form Rendering */}
      {renderForm()}

      {/* System Overview Cards */}
      <h3 style={{ marginTop: '20px' }}>System Overview</h3>
      <div className="summary-cards" style={{ display: 'flex', gap: '20px' }}>
        <div className="card" style={{ border: '1px solid #ccc', padding: '15px' }}>
          <h4>Total Patients</h4>
          <p style={{ fontSize: '1.5em' }}>{patientCount}</p>
        </div>
        <div className="card" style={{ border: '1px solid #ccc', padding: '15px' }}>
          <h4>Total Doctors</h4>
          <p style={{ fontSize: '1.5em' }}>{doctorList.length}</p>
        </div>
      </div>

      {/* Doctor Directory Table */}
      <h3 style={{ marginTop: '30px' }}>Doctor Directory</h3>
      {/* ... Doctor table display logic goes here ... */}
      <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
        {/* ... table content remains the same ... */}
        <thead>
          <tr>
            <th style={{padding: '5px'}}>Name</th>
            <th style={{padding: '5px'}}>Specialization</th>
            <th style={{padding: '5px'}}>License</th>
            <th style={{padding: '5px'}}>Contact Email</th>
          </tr>
        </thead>
        <tbody>
          {doctorList.length > 0 ? doctorList.map(doctor => (
            <tr key={doctor._id}>
              <td style={{padding: '5px'}}>{doctor.name}</td>
              <td style={{padding: '5px'}}>{doctor.specialization}</td>
              <td style={{padding: '5px'}}>{doctor.licenseNumber}</td>
              <td style={{padding: '5px'}}>{doctor.userId ? doctor.userId.email : 'N/A'}</td>
            </tr>
          )) : <tr><td colSpan="4" style={{textAlign: 'center', padding: '10px'}}>No doctor data available.</td></tr>}
        </tbody>
      </table>
    </div>
    )
  );
};

export default AdminDashboard;
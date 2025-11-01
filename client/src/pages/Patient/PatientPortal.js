// client/src/pages/Patient/PatientPortal.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import AppointmentBookingForm from '../../components/forms/AppointmentBookingForm';

const BASE_URL = 'http://localhost:5000/api'; 

const PatientPortal = () => {
    const { user, logout } = useAuth();
    const [patientData, setPatientData] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isBooking, setIsBooking] = useState(false);

    useEffect(() => {
        if (user && user.token) {
            fetchPatientData();
        }
    }, [user]);

    const fetchPatientData = async () => {
        setLoading(true);
        setError(null);
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };

            // NOTE: In a real app, this route would query the patient table using the logged-in user ID
            // For now, we assume a placeholder endpoint that returns the user's patient data and appointments
            
            // Fetch Appointments for the current user (filtered by user.role in the backend)
            const apptRes = await axios.get(`${BASE_URL}/appointments`, config);
            setAppointments(apptRes.data);

            // Placeholder: Assume the user's name is enough for now
            setPatientData({ name: user.username, patientId: 'P-001' });

        } catch (err) {
            console.error("Data Fetch Error:", err.response || err);
            setError("Network Error: Could not load data. Please check server.");
        } finally {
            setLoading(false);
        }
    };

    const handleBookingSuccess = () => {
        setIsBooking(false); // Close the form
        fetchPatientData(); // Refresh the list of appointments
    };

    if (loading) {
        return <div style={{padding: '20px'}}>Loading Patient Portal...</div>;
    }

    return (
        user && (
        <div style={{ padding: '20px' }}>
            <h2>Welcome, {patientData?.name || user.username}</h2>
            <p>Patient ID: **{patientData?.patientId || 'N/A'}**</p>
            <button onClick={logout} style={{ float: 'right' }}>Logout</button>
            
            {error && <p style={{ color: 'red', marginTop: '10px' }}>Error: {error}</p>}

            {/* Appointment Booking Section */}
            <h3 style={{ marginTop: '30px' }}>Schedule Appointment</h3>
            <button onClick={() => setIsBooking(!isBooking)} style={{ padding: '10px', backgroundColor: '#007bff', color: 'white' }}>
                {isBooking ? 'Close Form' : '+ Book New Appointment'}
            </button>
            
            {isBooking && <AppointmentBookingForm onBookingSuccess={handleBookingSuccess} />}

            {/* Appointment History */}
            <h3 style={{ marginTop: '30px' }}>Your Appointments ({appointments.length})</h3>
            
            <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                <thead>
                    <tr>
                        <th style={{padding: '5px'}}>Date</th>
                        <th style={{padding: '5px'}}>Doctor</th>
                        <th style={{padding: '5px'}}>Reason</th>
                        <th style={{padding: '5px'}}>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {appointments.length > 0 ? appointments.map(app => (
                        <tr key={app._id}>
                            <td style={{padding: '5px'}}>{new Date(app.appointmentDate).toLocaleDateString()}</td>
                            <td style={{padding: '5px'}}>{app.doctor.name}</td>
                            <td style={{padding: '5px'}}>{app.reason}</td>
                            <td style={{padding: '5px', fontWeight: 'bold', color: app.status === 'Scheduled' ? 'blue' : 'green'}}>{app.status}</td>
                        </tr>
                    )) : <tr><td colSpan="4" style={{textAlign: 'center', padding: '10px'}}>You have no scheduled appointments.</td></tr>}
                </tbody>
            </table>
        </div>
        )
    );
};

export default PatientPortal;
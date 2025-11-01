// client/src/pages/Doctor/DoctorSchedule.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api'; 

const DoctorSchedule = () => {
    const { user, logout } = useAuth();
    const [myAppointments, setMyAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (user && user.token) {
            fetchAppointments();
        }
    }, [user]);

    const fetchAppointments = async () => {
        setLoading(true);
        setError(null);
        try {
            // Configuration with JWT token for authentication
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            
            // GET /api/appointments will use the Doctor role in the token 
            // to automatically filter appointments relevant to this doctor
            const res = await axios.get(`${BASE_URL}/appointments`, config);
            setMyAppointments(res.data);

        } catch (err) {
            console.error("Appointment Fetch Error:", err.response || err);
            if (err.response && (err.response.status === 401 || err.response.status === 403)) {
                setError("Access denied or session expired.");
                logout();
            } else {
                setError("Network Error: Cannot connect to fetch appointments.");
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div style={{padding: '20px'}}>Loading Schedule...</div>;
    }

    return (
        user && (
        <div style={{ padding: '20px' }}>
            <h2>🩺 Dr. {user.username}'s Schedule</h2>
            <button onClick={logout} style={{ float: 'right' }}>Logout</button>
            
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            
            <h3 style={{ marginTop: '20px' }}>Upcoming Appointments ({myAppointments.length})</h3>
            
            <table border="1" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                <thead>
                    <tr>
                        <th style={{padding: '5px'}}>Date</th>
                        <th style={{padding: '5px'}}>Time</th>
                        <th style={{padding: '5px'}}>Patient</th>
                        <th style={{padding: '5px'}}>Reason</th>
                        <th style={{padding: '5px'}}>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {myAppointments.length > 0 ? myAppointments.map(app => (
                        <tr key={app._id}>
                            <td style={{padding: '5px'}}>{new Date(app.appointmentDate).toLocaleDateString()}</td>
                            <td style={{padding: '5px'}}>{app.appointmentTime}</td>
                            <td style={{padding: '5px'}}>{app.patient.name} ({app.patient.patientId})</td>
                            <td style={{padding: '5px'}}>{app.reason}</td>
                            <td style={{padding: '5px'}}>{app.status}</td>
                        </tr>
                    )) : <tr><td colSpan="5" style={{textAlign: 'center', padding: '10px'}}>No appointments scheduled.</td></tr>}
                </tbody>
            </table>
        </div>
        )
    );
};

export default DoctorSchedule;
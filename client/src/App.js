// client/src/App.js

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom'; // Import necessary components
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register'; // We'll use this now!
import PrivateRoute from './components/PrivateRoute';
import AdminDashboard from './pages/Admin/AdminDashboard';
import DoctorSchedule from './pages/Doctor/DoctorSchedule';

function App() {
  return (
    // Note: BrowserRouter is imported and used in index.js, so we only use Routes here.
    <Routes>
      
      {/* Default Route: Redirects from / to /login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public Routes (No login required) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} /> {/* <--- ADDED */}
      
      {/* --- Protected Routes (Login and Role Check Required) --- */}
      
      {/* Admin Dashboard */}
      <Route element={<PrivateRoute allowedRoles={['Admin']} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>

      {/* Doctor Schedule */}
      <Route element={<PrivateRoute allowedRoles={['Doctor', 'Admin']} />}>
        <Route path="/doctor/schedule" element={<DoctorSchedule />} />
      </Route>

      {/* Catch-all Route */}
      <Route path="*" element={<h2>404 - Page Not Found</h2>} />
    </Routes>
  );
}

export default App;
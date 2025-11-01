// client/src/components/PrivateRoute.js

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    // Show a loading state while checking authentication status
    return <div>Loading authentication...</div>; 
  }
  
  // 1. Check if user is logged in
  if (!user) {
    // If not logged in, redirect to the login page
    return <Navigate to="/login" replace />;
  }

  // 2. Check if the user has the required role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If logged in but unauthorized, redirect to /unauthorized page
    return <Navigate to="/unauthorized" replace />; 
  }

  // User is logged in and authorized, render the child component (the dashboard)
  return <Outlet />;
};

export default PrivateRoute;
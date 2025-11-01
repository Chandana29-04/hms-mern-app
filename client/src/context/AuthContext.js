// client/src/context/AuthContext.js
import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';

// The base URL for your Express backend
const API_URL = 'http://localhost:5000/api/auth'; 

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Check localStorage for existing user data on load
  const [user, setUser] = useState(() => {
    const userInfo = localStorage.getItem('userInfo');
    return userInfo ? JSON.parse(userInfo) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const config = { headers: { 'Content-Type': 'application/json' } };
      
      // Hit the backend login API
      const { data } = await axios.post(`${API_URL}/login`, { email, password }, config);
      
      // Successful login: update state and localStorage
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      setLoading(false);
      return true; // Success indicator

    } catch (err) {
      const errorMessage = err.response && err.response.data.message 
                          ? err.response.data.message 
                          : 'Login failed. Check server connection.';
      setError(errorMessage);
      setLoading(false);
      return false; // Failure indicator
    }
  };

  const register = async (username, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const config = { headers: { 'Content-Type': 'application/json' } };
      
      // Hit the backend register API
      const { data } = await axios.post(`${API_URL}/register`, 
        { username, email, password, role: 'Patient' }, // Default role is Patient
        config
      );
      
      // Registration typically logs the user in immediately
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      setLoading(false);
      return { success: true };

    } catch (err) {
      const errorMessage = err.response && err.response.data.message 
                          ? err.response.data.message 
                          : 'Registration failed. Check server connection.';
      setError(errorMessage);
      setLoading(false);
      return { success: false, message: errorMessage };
    }
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, register }}>
      {/* FIX: 'register' is now included in the shared value object */}
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to easily consume the context
export const useAuth = () => {
  return useContext(AuthContext);
};
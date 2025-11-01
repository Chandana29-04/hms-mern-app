// client/src/pages/Auth/Login.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { user, loading, error, login } = useAuth();
  const navigate = useNavigate();

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      // Redirect based on role (Implement logic to map roles to specific dashboard paths)
      const path = user.role === 'Admin' ? '/admin/dashboard' : '/patient/portal';
      navigate(path);
    }
  }, [user, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }
    const success = await login(email, password);
    
    if (success) {
      // Redirection is handled by the useEffect hook above
    } else {
      // Error message is displayed below via {error}
    }
  };

  return (
    <div className="login-container">
      <h2>Hospital Management System Login</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <form onSubmit={submitHandler}>
        <div>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p>Need an account? <span onClick={() => navigate('/register')}>Register Here</span></p>
    </div>
  );
};

export default Login;
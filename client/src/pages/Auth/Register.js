// client/src/pages/Auth/Register.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { user, loading, error, register } = useAuth();
  const navigate = useNavigate();

  // Redirect after successful registration (login happens automatically)
  useEffect(() => {
    if (user) {
      // Directs new patients to the default patient portal path
      navigate('/patient/portal'); 
    }
  }, [user, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    
    // Call the register function from the context
    await register(username, email, password);
  };

  return (
    <div className="auth-container" style={{maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc'}}>
      <h2>Register for HMS Patient Portal</h2>
      {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
      
      <form onSubmit={submitHandler}>
        <div style={{marginBottom: '15px'}}>
          <label style={{display: 'block'}}>Username</label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
            style={{width: '100%', padding: '8px'}}
          />
        </div>
        <div style={{marginBottom: '15px'}}>
          <label style={{display: 'block'}}>Email</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={{width: '100%', padding: '8px'}}
          />
        </div>
        <div style={{marginBottom: '15px'}}>
          <label style={{display: 'block'}}>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={{width: '100%', padding: '8px'}}
          />
        </div>
        <div style={{marginBottom: '15px'}}>
          <label style={{display: 'block'}}>Confirm Password</label>
          <input 
            type="password" 
            value={confirmPassword} 
            onChange={(e) => setConfirmPassword(e.target.value)} 
            required 
            style={{width: '100%', padding: '8px'}}
          />
        </div>
        <button 
          type="submit" 
          disabled={loading || user}
          style={{padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer'}}
        >
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
      <p style={{marginTop: '15px'}}>
        Already have an account? 
        <span onClick={() => navigate('/login')} style={{ cursor: 'pointer', color: '#007bff' }}>Login Here</span>
      </p>
    </div>
  );
};

export default Register;
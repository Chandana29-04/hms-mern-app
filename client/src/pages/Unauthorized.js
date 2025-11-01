// client/src/pages/Unauthorized.js

import React from 'react';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
    const navigate = useNavigate();
    return (
        <div style={{padding: '40px', textAlign: 'center'}}>
            <h2>🚫 Access Denied (403)</h2>
            <p>You do not have the required permissions to view this page ({window.location.pathname}).</p>
            <button onClick={() => navigate('/login')}>Go to Login</button>
        </div>
    );
};
export default Unauthorized;
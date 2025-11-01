// server/server.js

require('dotenv').config(); // Load variables from .env first
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// --- Initialization ---
const PORT = process.env.PORT || 5000;
const app = express();

// --- Middleware ---
app.use(express.json()); // Allows the server to accept JSON data
app.use(cors()); // Enables Cross-Origin Resource Sharing for the React client

// --- Database Connection ---
const connectDB = async () => {
  try {
    // Uses the MONGO_URI from the .env file
    await mongoose.connect(process.env.MONGO_URI);
    console.log('💚 MongoDB connected successfully!');
  } catch (err) {
    console.error('💔 MongoDB connection failed:', err.message);
    // Exit process with failure
    process.exit(1);
  }
};
connectDB();

// --- Routes ---
// 1. Authentication and User Management (Phase 1)
app.use('/api/auth', require('./routes/authRoutes'));

// 2. Core CRUD Modules (Phase 3)
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));

// 3. Operational Modules (Phase 3)
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/bills', require('./routes/billRoutes'));


// Basic status check route
app.get('/', (req, res) => res.send('HMS Backend API is running...'));


// --- Start Server ---
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
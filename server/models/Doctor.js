// server/models/Doctor.js

const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  userId: {
    // Links the doctor profile to their user account for login and RBAC
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  specialization: {
    type: String,
    required: true,
  },
  contact: {
    phone: String,
    email: String, // Can be the same as the user email
  },
  licenseNumber: {
    type: String,
    unique: true,
    required: true,
  },
  fee: {
    type: Number, // Consultation fee
    default: 500,
  },
  // Availability schedule: critical for appointment management
  schedule: [{
    day: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        required: true,
    },
    startTime: String, // e.g., "09:00"
    endTime: String,   // e.g., "17:00"
    slotDuration: {    // Defines how long each appointment slot is
        type: Number,  // Duration in minutes, e.g., 30
        default: 30,
    }
  }],
}, { timestamps: true });

module.exports = mongoose.model('Doctor', DoctorSchema);
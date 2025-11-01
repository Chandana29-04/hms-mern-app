// server/models/Appointment.js

const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  // --- Core References ---
  patient: {
    // Links to the Patient record
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Patient',
    required: true,
  },
  doctor: {
    // Links to the Doctor record
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
  },
  
  // --- Time and Date Details ---
  appointmentDate: {
    type: Date, // Date of the appointment (e.g., YYYY-MM-DD)
    required: true,
  },
  appointmentTime: {
    type: String, // Time of the appointment (e.g., "10:30")
    required: true,
  },
  // The duration can be derived from the Doctor's schedule, but storing it here
  // ensures consistency if the doctor's general schedule changes later.
  duration: {
    type: Number, // Duration in minutes (e.g., 30)
    default: 30,
  },

  // --- Status and Notes ---
  status: {
    type: String,
    enum: ['Scheduled', 'Confirmed', 'Cancelled', 'Completed', 'No-Show'],
    default: 'Scheduled',
  },
  reason: {
    type: String,
    required: true,
    maxlength: 250,
  },
  notes: {
    type: String, // Notes added by the doctor or receptionist post-appointment
  },
}, { timestamps: true });

// Optional: Add a compound index to ensure no duplicate bookings for the same doctor/time slot
AppointmentSchema.index({ doctor: 1, appointmentDate: 1, appointmentTime: 1 }, { unique: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);
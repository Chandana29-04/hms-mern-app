// server/models/Patient.js

const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  userId: {
    // Links the patient profile to their user account if they use the patient portal
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    unique: true,
    sparse: true, // Allows null/missing values, important if patient isn't a portal user
  },
  patientId: {
    type: String,
    unique: true,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  dateOfBirth: {
    type: Date,
    required: true,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
  },
  contact: {
    phone: String,
    address: String,
  },
  // Medical History: Stored as an array of embedded documents
  medicalHistory: [{
    date: {
      type: Date,
      default: Date.now,
    },
    diagnosis: String,
    treatment: String,
    notes: String,
    // Reference to the doctor who recorded this entry
    recordedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor',
    }
  }],
  // Array of current medications
  medications: [{
    name: String,
    dosage: String,
    startDate: Date,
  }]
}, { timestamps: true });

module.exports = mongoose.model('Patient', PatientSchema);
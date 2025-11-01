// server/routes/patientRoutes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { 
    createPatientRecord, 
    getAllPatients, 
    getPatientById, 
    updatePatientRecord, 
    deletePatientRecord 
} = require('../controllers/patientController');

// Only Admins and Receptionists can view all patient data
router.get('/', protect, authorize('Admin', 'Receptionist'), getAllPatients);

// Patient Registration (Receptionist, Admin)
router.post('/', protect, authorize('Admin', 'Receptionist'), createPatientRecord);

// Specific Patient routes
router.route('/:id')
    // Get patient data (Admin, Receptionist, Doctor, or the Patient themselves)
    .get(protect, getPatientById) 
    // Update patient record (Admin, Receptionist)
    .put(protect, authorize('Admin', 'Receptionist'), updatePatientRecord) 
    // Delete record (Admin only)
    .delete(protect, authorize('Admin'), deletePatientRecord);

module.exports = router;
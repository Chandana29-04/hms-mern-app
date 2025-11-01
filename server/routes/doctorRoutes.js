// server/routes/doctorRoutes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { 
    createDoctorProfile, 
    getAllDoctors, 
    getDoctorById, 
    updateDoctorProfile, 
    deleteDoctorProfile 
} = require('../controllers/doctorController');

// Route to get all doctors (accessible by Admin and Receptionist)
router.get('/', protect, authorize('Admin', 'Receptionist'), getAllDoctors);

// Route to create a new doctor profile (Admin only)
router.post('/', protect, authorize('Admin'), createDoctorProfile);

// Routes for specific doctor ID
router.route('/:id')
    // Get profile (accessible by Admin, Receptionist, or the Doctor themselves)
    .get(protect, getDoctorById) 
    // Update profile (Admin or the Doctor themselves)
    .put(protect, authorize('Admin', 'Doctor'), updateDoctorProfile) 
    // Delete profile (Admin only)
    .delete(protect, authorize('Admin'), deleteDoctorProfile);

module.exports = router;
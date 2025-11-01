// server/routes/appointmentRoutes.js

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { 
    createAppointment, 
    getAppointments, 
    getAppointmentById, 
    updateAppointmentStatus, 
    cancelAppointment 
} = require('../controllers/appointmentController');

// Route to create a new appointment (accessible by Patient, Receptionist, Admin)
router.post('/', protect, authorize('Patient', 'Receptionist', 'Admin'), createAppointment);

// Route to get all appointments (Admin/Receptionist) or specific user's appointments
router.get('/', protect, getAppointments);

// Routes for specific appointment ID
router.route('/:id')
    .get(protect, getAppointmentById)
    // Update status (e.g., Confirmed, Completed) - accessible by staff
    .put(protect, authorize('Admin', 'Receptionist', 'Doctor'), updateAppointmentStatus) 
    // Cancel appointment - accessible by anyone involved
    .delete(protect, cancelAppointment);

// Crucial: Export the router
module.exports = router;
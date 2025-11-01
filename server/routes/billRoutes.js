// server/routes/billRoutes.js

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { 
    createBill, 
    getBills, 
    getBillById, 
    updateBillPaymentStatus, 
    deleteBill 
} = require('../controllers/billController');

// Only staff (Admin, Receptionist) can create a bill
router.post('/', protect, authorize('Admin', 'Receptionist'), createBill);

// Staff can view all bills; Patients can view their own bills (logic in controller)
router.get('/', protect, getBills); 

// Routes for specific Bill ID
router.route('/:id')
    .get(protect, getBillById)
    // Staff can update payment status
    .put(protect, authorize('Admin', 'Receptionist'), updateBillPaymentStatus) 
    // Admin only can delete a bill (for audit control)
    .delete(protect, authorize('Admin'), deleteBill); 

// Crucial: Export the router
module.exports = router;
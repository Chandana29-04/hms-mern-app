// server/controllers/doctorController.js
const Doctor = require('../models/Doctor');
const User = require('../models/User'); // Needed to link profile to user account

// @desc    Create a new Doctor Profile
// @route   POST /api/doctors
// @access  Private/Admin
exports.createDoctorProfile = async (req, res) => {
    const { userId, specialization, licenseNumber, name, fee, schedule } = req.body;
    
    try {
        // 1. Ensure the linked User account exists and has the 'Doctor' role
        const user = await User.findById(userId);
        if (!user || user.role !== 'Doctor') {
            return res.status(400).json({ message: 'User not found or is not registered as a Doctor user.' });
        }

        const doctor = await Doctor.create({ 
            userId, 
            specialization, 
            licenseNumber, 
            name: name || user.username, // Use name from body or fallback to username
            fee,
            schedule,
        });
        res.status(201).json(doctor);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all Doctor Profiles
// @route   GET /api/doctors
// @access  Private/Admin, Receptionist
exports.getAllDoctors = async (req, res) => {
    try {
        // Use .populate('userId') to fetch the associated User data (e.g., email)
        const doctors = await Doctor.find({}).populate('userId', 'email username');
        res.status(200).json(doctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single Doctor Profile
// @route   GET /api/doctors/:id
// @access  Private/All Authenticated (with permission check)
exports.getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).populate('userId', 'email username');
        
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor profile not found' });
        }
        
        // Security check: Only allow Admin or the profile owner to view details
        if (req.user.role !== 'Admin' && req.user.id !== doctor.userId.toString()) {
            return res.status(403).json({ message: 'Access denied to this specific profile.' });
        }

        res.status(200).json(doctor);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update and Delete functions follow similar logic, ensuring authorization is checked.
exports.updateDoctorProfile = async (req, res) => { /* ... implementation ... */ };
exports.deleteDoctorProfile = async (req, res) => { /* ... implementation ... */ };
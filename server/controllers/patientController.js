// server/controllers/patientController.js
const Patient = require('../models/Patient');
const { generatePatientId } = require('../utils/idGenerator'); // We will define this helper function later

// @desc    Create a new Patient Record (Registration)
// @route   POST /api/patients
// @access  Private/Admin, Receptionist
exports.createPatientRecord = async (req, res) => {
    const { name, dateOfBirth, gender, contact, userId } = req.body;
    
    try {
        const patientId = generatePatientId(); // Generate a unique ID (e.g., HMS-0001)

        const patient = await Patient.create({
            name,
            patientId,
            dateOfBirth,
            gender,
            contact,
            userId: userId || undefined, // Link to portal user if provided
        });
        res.status(201).json(patient);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get single Patient Record
// @route   GET /api/patients/:id
// @access  Private/All Authenticated (with permission check)
exports.getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id)
            .populate('userId', 'email') // Get linked portal user info
            .populate('medicalHistory.recordedBy', 'name specialization'); // Get doctor info
        
        if (!patient) {
            return res.status(404).json({ message: 'Patient record not found' });
        }
        
        // Security Check: Allow Admin, Doctor, or the linked Patient user to access
        const isAuthorizedStaff = ['Admin', 'Doctor', 'Receptionist'].includes(req.user.role);
        const isOwner = patient.userId && req.user.id === patient.userId.toString();

        if (!isAuthorizedStaff && !isOwner) {
            return res.status(403).json({ message: 'Access denied to this patient record.' });
        }

        res.status(200).json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update and Delete functions follow similar logic, ensuring authorization is checked.
exports.getAllPatients = async (req, res) => { /* ... implementation ... */ };
exports.updatePatientRecord = async (req, res) => { /* ... implementation ... */ };
exports.deletePatientRecord = async (req, res) => { /* ... implementation ... */ };
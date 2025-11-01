// server/controllers/appointmentController.js

const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient'); 

// Helper function to check if a requested time slot is busy
const isSlotBusy = async (doctorId, appointmentDate, appointmentTime) => {
    const existingAppointment = await Appointment.findOne({
        doctor: doctorId,
        appointmentDate: new Date(appointmentDate),
        appointmentTime: appointmentTime,
        status: { $in: ['Scheduled', 'Confirmed'] } // Check only active appointments
    });
    return !!existingAppointment;
};

// @desc    Create a new Appointment
// @route   POST /api/appointments
// @access  Private/Patient, Receptionist, Admin
exports.createAppointment = async (req, res) => {
    const { patient, doctor: doctorId, appointmentDate, appointmentTime, reason } = req.body;

    try {
        const isBusy = await isSlotBusy(doctorId, appointmentDate, appointmentTime);
        if (isBusy) {
            return res.status(400).json({ message: 'This time slot is already booked or unavailable.' });
        }

        const appointment = await Appointment.create({
            patient,
            doctor: doctorId,
            appointmentDate: new Date(appointmentDate),
            appointmentTime,
            reason
        });

        res.status(201).json(appointment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get Appointments (Filtered by role)
// @route   GET /api/appointments
// @access  Private/All Authenticated
exports.getAppointments = async (req, res) => {
    try {
        const { role, id } = req.user;
        let filter = {};

        if (role === 'Doctor') {
            const doctorProfile = await Doctor.findOne({ userId: id });
            if (doctorProfile) {
                filter.doctor = doctorProfile._id;
            }
        } else if (role === 'Patient') {
            const patientProfile = await Patient.findOne({ userId: id });
            if (patientProfile) {
                filter.patient = patientProfile._id;
            }
        }

        const appointments = await Appointment.find(filter)
            .populate('patient', 'name patientId')
            .populate('doctor', 'name specialization');

        res.status(200).json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single Appointment
// @route   GET /api/appointments/:id
// @access  Private/All Authenticated (with permission check)
exports.getAppointmentById = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate('patient', 'name patientId')
            .populate('doctor', 'name specialization');

        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found.' });
        }

        // Simple access check: Admin, Doctor involved, Patient involved
        const isAuthorizedStaff = ['Admin', 'Receptionist'].includes(req.user.role) || (req.user.role === 'Doctor' && appointment.doctor.userId.toString() === req.user.id);
        const isOwner = appointment.patient.userId && appointment.patient.userId.toString() === req.user.id;
        
        if (!isAuthorizedStaff && !isOwner) {
            return res.status(403).json({ message: 'Access denied.' });
        }

        res.json(appointment);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @desc    Update Appointment Status
// @route   PUT /api/appointments/:id
// @access  Private/Admin, Receptionist, Doctor
exports.updateAppointmentStatus = async (req, res) => {
    const { status, notes } = req.body;
    try {
        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id, 
            { status, notes }, 
            { new: true, runValidators: true }
        );
        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found.' });
        }
        res.json(appointment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Cancel Appointment
// @route   DELETE /api/appointments/:id
// @access  Private/All Authenticated (if involved)
exports.cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);
        if (!appointment) {
            return res.status(404).json({ message: 'Appointment not found.' });
        }
        
        // Only Admin or the Patient/Doctor involved can cancel
        const isAuthorizedStaff = req.user.role === 'Admin' || appointment.doctor.userId.toString() === req.user.id;
        const isOwner = appointment.patient.userId && appointment.patient.userId.toString() === req.user.id;

        if (!isAuthorizedStaff && !isOwner) {
            return res.status(403).json({ message: 'Only authorized users can cancel this appointment.' });
        }

        appointment.status = 'Cancelled';
        await appointment.save();

        res.json({ message: 'Appointment cancelled successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// server/controllers/billController.js

const Bill = require('../models/Bill');

// Helper function to calculate totals from itemized services
const calculateTotals = (services, taxRate) => {
    let subTotal = 0;
    
    // Calculate line totals and subTotal
    const updatedServices = services.map(service => {
        const lineTotal = service.quantity * service.unitPrice;
        subTotal += lineTotal;
        return { ...service, lineTotal };
    });

    const taxAmount = subTotal * taxRate;
    const totalAmount = subTotal + taxAmount;
    
    return { subTotal, totalAmount, updatedServices };
};

// @desc    Create a new Bill (Invoice)
// @route   POST /api/bills
// @access  Private/Admin, Receptionist
exports.createBill = async (req, res) => {
    const { patient, services, amountPaid, paymentMethod, insuranceClaimed, insuranceProvider } = req.body;
    
    try {
        // 1. Calculate financial details
        const taxRate = 0.05; // Use fixed rate from schema default
        const { subTotal, totalAmount, updatedServices } = calculateTotals(services, taxRate);

        // 2. Determine payment status
        let paymentStatus = 'Pending';
        if (amountPaid >= totalAmount) {
            paymentStatus = 'Paid';
        } else if (amountPaid > 0) {
            paymentStatus = 'Partial';
        }
        
        // 3. Generate a unique invoice number (e.g., INV-2024-001)
        // NOTE: In a production app, this requires a robust counter service.
        const invoiceNumber = `INV-${Date.now()}`; 

        const bill = await Bill.create({
            patient,
            billedBy: req.user.id, // ID of the staff creating the bill (from JWT)
            invoiceNumber,
            services: updatedServices,
            subTotal,
            totalAmount,
            amountPaid: amountPaid || 0,
            paymentStatus,
            paymentMethod,
            insuranceClaimed,
            insuranceProvider
        });
        
        res.status(201).json(bill);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all Bills (Staff) or Patient's Bills (Patient)
// @route   GET /api/bills
// @access  Private/All Authenticated (with permission check)
exports.getBills = async (req, res) => {
    const { role, id } = req.user;
    let filter = {};

    try {
        if (role === 'Patient') {
            // Find the Patient ID linked to the current User ID
            const patientProfile = await Patient.findOne({ userId: id });
            if (!patientProfile) {
                return res.status(404).json({ message: 'Patient profile not found.' });
            }
            filter.patient = patientProfile._id;
        } 
        // If Admin/Receptionist, filter is empty, showing all bills

        const bills = await Bill.find(filter)
            .populate('patient', 'name patientId') // Show patient details
            .sort({ createdAt: -1 }); // Show newest first

        res.status(200).json(bills);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update Bill Payment Status
// @route   PUT /api/bills/:id
// @access  Private/Admin, Receptionist
exports.updateBillPaymentStatus = async (req, res) => {
    const { amountPaid, paymentMethod } = req.body;
    
    try {
        const bill = await Bill.findById(req.params.id);
        if (!bill) {
            return res.status(404).json({ message: 'Bill not found.' });
        }

        // Logic to update payment status based on amount paid
        const newAmountPaid = bill.amountPaid + (amountPaid || 0); // Allow adding to paid amount
        let paymentStatus = bill.paymentStatus;

        if (newAmountPaid >= bill.totalAmount) {
            paymentStatus = 'Paid';
        } else if (newAmountPaid > 0) {
            paymentStatus = 'Partial';
        } else {
            paymentStatus = 'Pending';
        }

        bill.amountPaid = newAmountPaid;
        bill.paymentMethod = paymentMethod || bill.paymentMethod;
        bill.paymentStatus = paymentStatus;

        const updatedBill = await bill.save();
        res.json(updatedBill);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Implementation for getBillById and deleteBill functions...
exports.getBillById = async (req, res) => { /* ... */ };
exports.deleteBill = async (req, res) => { /* ... */ };
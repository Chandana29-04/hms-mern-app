// server/models/Bill.js

const mongoose = require('mongoose');

const BillSchema = new mongoose.Schema({
  // --- Core References ---
  patient: {
    // Links to the patient who incurred the charges
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  billedBy: {
    // Links to the staff member (Receptionist/Admin) who created the bill
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  
  // --- Invoice Details ---
  invoiceNumber: {
    type: String,
    unique: true,
    required: true,
  },
  
  // --- Itemized Charges ---
  services: [{
    description: {
        type: String,
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        default: 1,
    },
    unitPrice: {
        type: Number,
        required: true,
    },
    // The total for this specific item (quantity * unitPrice)
    lineTotal: Number, 
  }],

  // --- Financial Totals ---
  subTotal: {
    type: Number,
    default: 0,
  },
  taxRate: {
    type: Number,
    default: 0.05, // Example 5% tax
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  amountPaid: {
    type: Number,
    default: 0,
  },
  
  // --- Payment Status ---
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Partial', 'Paid', 'Cancelled'],
    default: 'Pending',
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Card', 'Insurance', 'Transfer', 'Not Applicable'],
    default: 'Not Applicable',
  },
  
  // Insurance details (optional)
  insuranceClaimed: {
    type: Boolean,
    default: false,
  },
  insuranceProvider: String,

}, { timestamps: true });

module.exports = mongoose.model('Bill', BillSchema);
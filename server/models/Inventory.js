// server/models/Inventory.js

const mongoose = require('mongoose');

const InventorySchema = new mongoose.Schema({
  itemName: {
    type: String,
    required: true,
    unique: true, // Ensures only one entry per item name
  },
  itemCode: {
    type: String,
    unique: true,
  },
  category: {
    type: String,
    enum: ['Medication', 'Supply', 'Equipment', 'Other'],
    default: 'Medication',
  },
  // --- Stock Management ---
  currentStock: {
    type: Number,
    required: true,
    default: 0,
  },
  reorderLevel: {
    type: Number, // Threshold to trigger a new order
    default: 50,
  },
  unitOfMeasure: {
    type: String, // e.g., "Pills", "mL", "Boxes"
    required: true,
  },
  
  // --- Financials and Supplier ---
  purchasePrice: {
    type: Number, // Cost to the hospital
    required: true,
  },
  sellingPrice: {
    type: Number, // Price charged to patient
    required: true,
  },
  supplier: {
    type: String,
  },
  
  // --- Expiry and Batch Tracking (crucial for medical items) ---
  batchNumber: {
    type: String,
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  
}, { timestamps: true });

module.exports = mongoose.model('Inventory', InventorySchema);
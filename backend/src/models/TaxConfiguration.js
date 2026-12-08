const mongoose = require('mongoose');

const taxConfigurationSchema = new mongoose.Schema(
  {
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    taxName: {
      type: String,
      required: [true, 'Tax Name is required'],
      trim: true,
    },
    taxPercentage: {
      type: Number,
      required: [true, 'Tax Percentage is required'],
      min: [0, 'Tax percentage cannot be negative'],
      max: [100, 'Tax percentage cannot exceed 100'],
    },
    taxType: {
      type: String,
      required: [true, 'Tax Type is required'],
      enum: ['CGST', 'SGST', 'IGST', 'GST', 'VAT', 'OTHER'],
    },
    applicability: {
      type: String,
      enum: ['intra_state', 'inter_state', 'all'],
      default: 'all',
    },
    effectiveDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

taxConfigurationSchema.index({ country: 1, status: 1, applicability: 1 });

module.exports = mongoose.model('TaxConfiguration', taxConfigurationSchema);

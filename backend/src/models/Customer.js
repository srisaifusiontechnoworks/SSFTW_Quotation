const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Customer/Company Name is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Customer Address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      default: 'India',
    },
    postalCode: {
      type: String,
      required: [true, 'Postal Code is required'],
      trim: true,
    },
    gstin: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    contactNumber: {
      type: String,
      trim: true,
      default: '',
    },
    contacts: [
      {
        name: { type: String, trim: true, default: '' },
        phone: { type: String, trim: true, default: '' },
        email: { type: String, trim: true, default: '' },
      },
    ],
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

customerSchema.index({ companyName: 1, city: 1 });
customerSchema.index({ gstin: 1 }, { sparse: true });

module.exports = mongoose.model('Customer', customerSchema);

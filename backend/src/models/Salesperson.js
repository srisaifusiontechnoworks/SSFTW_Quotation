const mongoose = require('mongoose');

const salespersonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Salesperson Name is required'],
      trim: true,
    },
    contactNumber: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Salesperson', salespersonSchema);

const mongoose = require('mongoose');

const preparedByPersonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Person Name is required'],
      trim: true,
    },
    designation: {
      type: String,
      trim: true,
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

module.exports = mongoose.model('PreparedByPerson', preparedByPersonSchema);

const mongoose = require('mongoose');

const breakupComponentSchema = new mongoose.Schema(
  {
    componentName: {
      type: String,
      required: [true, 'Component name is required'],
      trim: true,
    },
    componentDescription: {
      type: String,
      trim: true,
      default: '',
    },
    componentPrice: {
      type: Number,
      required: [true, 'Component price is required'],
      min: [0, 'Component price cannot be negative'],
    },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product Name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Product Selling Price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    drgNumber: {
      type: String,
      trim: true,
      default: '',
    },
    hsnCode: {
      type: String,
      trim: true,
      default: '',
    },
    breakupComponents: {
      type: [breakupComponentSchema],
      default: [],
    },
    allowIncompleteBreakup: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', drgNumber: 'text', hsnCode: 'text' });

module.exports = mongoose.model('Product', productSchema);

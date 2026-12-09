const mongoose = require('mongoose');

const quotationBreakupItemSchema = new mongoose.Schema(
  {
    componentName: { type: String, required: true, trim: true },
    componentDescription: { type: String, trim: true, default: '' },
    componentPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const quotationItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    drgNumber: { type: String, trim: true, default: '' },
    hsnCode: { type: String, trim: true, default: '' },
    quantity: { type: Number, required: true, min: 0.01 },
    unitPrice: { type: Number, required: true, min: 0 },
    taxLabel: { type: String, trim: true, default: '' },
    taxPercentage: { type: Number, default: 0, min: 0 },
    lineAmount: { type: Number, required: true, min: 0 },
    showBreakup: { type: Boolean, default: false },
    breakupComponents: {
      type: [quotationBreakupItemSchema],
      default: [],
    },
  },
  { _id: true }
);

const appliedTaxSchema = new mongoose.Schema(
  {
    taxName: { type: String, required: true },
    taxType: { type: String, required: true },
    taxPercentage: { type: Number, required: true },
    taxableAmount: { type: Number, required: true },
    taxAmount: { type: Number, required: true },
  },
  { _id: false }
);

const quotationSchema = new mongoose.Schema(
  {
    quotationId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'finalized', 'cancelled'],
      default: 'draft',
    },
    quotationDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    validUntil: {
      type: Date,
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
    },
    customerSnapshot: {
      companyName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true, default: 'India' },
      postalCode: { type: String, required: true },
      gstin: { type: String, default: '' },
      contactPerson: { type: String, default: '' },
      contactNumber: { type: String, default: '' },
      contactEmail: { type: String, default: '' },
    },
    salespersonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Salesperson',
    },
    salespersonSnapshot: {
      name: { type: String, required: true },
      contactNumber: { type: String, default: '' },
      email: { type: String, default: '' },
    },
    preparedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PreparedByPerson',
    },
    preparedBySnapshot: {
      name: { type: String, required: true },
      designation: { type: String, default: '' },
    },
    currency: {
      type: String,
      default: 'INR',
    },
    items: {
      type: [quotationItemSchema],
      default: [],
    },
    untaxedAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    appliedTaxes: {
      type: [appliedTaxSchema],
      default: [],
    },
    taxAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    termsSnapshot: {
      termsAndConditions: { type: [String], default: [] },
      finalStatement: { type: String, default: '' },
    },
    companySnapshot: {
      companyName: { type: String, default: '' },
      addressLine1: { type: String, default: '' },
      addressLine2: { type: String, default: '' },
      city: { type: String, default: '' },
      postalCode: { type: String, default: '' },
      state: { type: String, default: '' },
      stateCode: { type: String, default: '' },
      country: { type: String, default: '' },
      gstin: { type: String, default: '' },
      logoData: { type: String, default: '' },
    },
    version: {
      type: Number,
      default: 1,
    },
    parentQuotationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quotation',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    finalizedAt: {
      type: Date,
      default: null,
    },
    editedAt: {
      type: Date,
      default: null,
    },
    editedBy: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      name: { type: String, default: '' },
    },
    editHistory: [
      {
        editedAt: { type: Date, default: Date.now },
        editedBy: { type: String, default: '' },
        changes: { type: [String], default: [] },
      },
    ],
  },
  { timestamps: true }
);

quotationSchema.index({ status: 1, createdAt: -1 });
quotationSchema.index({ 'customerSnapshot.companyName': 1 });
quotationSchema.index({ quotationDate: -1 });

module.exports = mongoose.model('Quotation', quotationSchema);

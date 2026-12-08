const mongoose = require('mongoose');

const companySettingsSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      default: 'SRI SAI FUSION TECHNO WORKS',
    },
    logoData: {
      type: String,
      default: '',
    },
    addressLine1: {
      type: String,
      default: 'SY No. 372/1A, Pazhanthandalam Village,',
    },
    addressLine2: {
      type: String,
      default: 'Thirumudivakkam, Kundrathur Taluk,',
    },
    city: {
      type: String,
      default: 'Kancheepuram',
    },
    postalCode: {
      type: String,
      default: '600044',
    },
    state: {
      type: String,
      default: 'Tamil Nadu',
    },
    stateCode: {
      type: String,
      default: 'TN',
    },
    country: {
      type: String,
      default: 'India',
    },
    gstin: {
      type: String,
      default: '33AEFFS6544E1Z3',
    },
    contactPhone: {
      type: String,
      default: '',
    },
    contactEmail: {
      type: String,
      default: '',
    },
    defaultCurrency: {
      type: String,
      default: 'INR',
    },
    defaultValidityDays: {
      type: Number,
      default: 30,
    },
    termsAndConditions: {
      type: [String],
      default: [
        '01. PRICE - EX WORKS AT FACTORY.',
        '02. DELIVERY TERMS – 3 to 4 Weeks from PO date and Proper Manufacturing Clearance.',
        '03. PAYMENT TERMS - ADVANCE 50%, BALANCE 25% AGAINST INSPECTION AND REMAINING 25% AGAINST DELIVERY.',
        '04. PACKING - N.A.',
        '05. TRANSPORTATION - OUR SCOPE.',
        '07. INSURANCE - OUR SCOPE.',
        '08. TAXES AND DUTIES AS PER LOCAL GOVERNMENT NORMS.',
        '09. LIQUIDATED DAMAGES - NOT APPLICABLE.',
        '10. QUALITY - AS PER REQUIREMENT.',
        '11. THE QUOTATION IS VALID UNTIL THE MENTIONED VALID PERIOD.',
      ],
    },
    finalStatement: {
      type: String,
      default: 'HOPE OUR RATES ARE COMPETITIVE AND AWAITING YOUR VALUABLE ORDER.',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CompanySettings', companySettingsSchema);

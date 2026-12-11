const CompanySettings = require('../models/CompanySettings');
const TaxConfiguration = require('../models/TaxConfiguration');

const seedDatabase = async () => {
  try {
    // 1. Seed Company Settings if none exist
    const settingsCount = await CompanySettings.countDocuments();
    if (settingsCount === 0) {
      await CompanySettings.create({});
      console.log('Seeded default SSFTW Company Settings');
    }

    // 3. Seed Tax Configurations if none exist
    const taxCount = await TaxConfiguration.countDocuments();
    if (taxCount === 0) {
      await TaxConfiguration.create([
        {
          country: 'India',
          taxName: 'CGST',
          taxPercentage: 9,
          taxType: 'CGST',
          applicability: 'intra_state',
          status: 'active',
        },
        {
          country: 'India',
          taxName: 'SGST',
          taxPercentage: 9,
          taxType: 'SGST',
          applicability: 'intra_state',
          status: 'active',
        },
        {
          country: 'India',
          taxName: 'IGST',
          taxPercentage: 18,
          taxType: 'IGST',
          applicability: 'inter_state',
          status: 'active',
        },
        {
          country: 'Singapore',
          taxName: 'Singapore GST',
          taxPercentage: 9,
          taxType: 'GST',
          applicability: 'all',
          status: 'active',
        },
        {
          country: 'UAE',
          taxName: 'UAE VAT',
          taxPercentage: 5,
          taxType: 'VAT',
          applicability: 'all',
          status: 'active',
        },
      ]);
      console.log('Seeded default Tax Configurations (India, Singapore, UAE)');
    }
  } catch (error) {
    console.error('Seed error:', error.message);
  }
};

module.exports = seedDatabase;

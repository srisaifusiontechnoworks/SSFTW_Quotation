const User = require('../models/User');
const CompanySettings = require('../models/CompanySettings');
const TaxConfiguration = require('../models/TaxConfiguration');

const seedDatabase = async () => {
  try {
    // 1. Seed default Admin & Staff users if none exist
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      await User.create([
        {
          name: 'SSFTW Admin',
          email: 'admin@ssftw.com',
          password: 'Admin@123',
          role: 'admin',
          status: 'active',
        },
        {
          name: 'Quotation Staff',
          email: 'staff@ssftw.com',
          password: 'Staff@123',
          role: 'staff',
          status: 'active',
        },
      ]);
      console.log('Seeded default users (admin@ssftw.com / Admin@123, staff@ssftw.com / Staff@123)');
    }

    // 2. Seed Company Settings if none exist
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

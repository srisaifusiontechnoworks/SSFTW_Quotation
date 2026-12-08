const CompanySettings = require('../models/CompanySettings');

const getCompanySettings = async (req, res, next) => {
  try {
    let settings = await CompanySettings.findOne();
    if (!settings) {
      settings = await CompanySettings.create({});
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

const updateCompanySettings = async (req, res, next) => {
  try {
    let settings = await CompanySettings.findOne();
    if (!settings) {
      settings = await CompanySettings.create({});
    }

    const fields = [
      'companyName',
      'logoData',
      'addressLine1',
      'addressLine2',
      'city',
      'postalCode',
      'state',
      'stateCode',
      'country',
      'gstin',
      'contactPhone',
      'contactEmail',
      'defaultCurrency',
      'defaultValidityDays',
      'termsAndConditions',
      'finalStatement',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) settings[f] = req.body[f];
    });

    await settings.save();
    res.json(settings);
  } catch (error) {
    next(error);
  }
};

module.exports = { getCompanySettings, updateCompanySettings };

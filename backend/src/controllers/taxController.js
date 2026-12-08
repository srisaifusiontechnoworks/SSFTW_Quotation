const TaxConfiguration = require('../models/TaxConfiguration');

const getTaxes = async (req, res, next) => {
  try {
    const { country, status } = req.query;
    const query = {};
    if (country) query.country = { $regex: `^${country}$`, $options: 'i' };
    if (status) query.status = status;
    const taxes = await TaxConfiguration.find(query).sort({ country: 1, taxType: 1 });
    res.json(taxes);
  } catch (error) {
    next(error);
  }
};

const createTax = async (req, res, next) => {
  try {
    const { country, taxName, taxPercentage, taxType, applicability, effectiveDate, status } =
      req.body;
    if (!country || !taxName || taxPercentage === undefined || !taxType) {
      return res.status(400).json({ message: 'Country, taxName, taxPercentage, and taxType are required' });
    }
    const tax = await TaxConfiguration.create({
      country,
      taxName,
      taxPercentage: Number(taxPercentage),
      taxType,
      applicability: applicability || 'all',
      effectiveDate: effectiveDate || Date.now(),
      status: status || 'active',
    });
    res.status(201).json(tax);
  } catch (error) {
    next(error);
  }
};

const updateTax = async (req, res, next) => {
  try {
    const tax = await TaxConfiguration.findById(req.params.id);
    if (!tax) return res.status(404).json({ message: 'Tax configuration not found' });
    ['country', 'taxName', 'taxPercentage', 'taxType', 'applicability', 'effectiveDate', 'status'].forEach(
      (f) => {
        if (req.body[f] !== undefined) tax[f] = req.body[f];
      }
    );
    await tax.save();
    res.json(tax);
  } catch (error) {
    next(error);
  }
};

module.exports = { getTaxes, createTax, updateTax };

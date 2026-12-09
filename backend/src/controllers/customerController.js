const Customer = require('../models/Customer');
const Quotation = require('../models/Quotation');

const getCustomers = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { gstin: { $regex: search, $options: 'i' } },
      ];
    }
    const customers = await Customer.find(query).sort({ companyName: 1 });
    res.json(customers);
  } catch (error) {
    next(error);
  }
};

const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const quotations = await Quotation.find({ customerId: customer._id })
      .select('quotationId quotationDate validUntil totalAmount status')
      .sort({ createdAt: -1 });

    res.json({ customer, quotations });
  } catch (error) {
    next(error);
  }
};

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const createCustomer = async (req, res, next) => {
  try {
    const { companyName, address, city, state, country, postalCode, gstin, contactNumber, contacts } =
      req.body;

    if (!companyName || !address || !city || !state || !country || !postalCode || !gstin) {
      return res.status(400).json({ message: 'All required customer fields including GSTIN must be provided' });
    }

    const normalizedGstin = gstin.trim().toUpperCase();
    if (!GSTIN_REGEX.test(normalizedGstin)) {
      return res.status(400).json({ message: 'Invalid GSTIN format. Must be 15 characters (e.g. 33AACCK7292H1ZF)' });
    }

    const existing = await Customer.findOne({
      companyName: { $regex: `^${companyName.trim()}$`, $options: 'i' },
      city: { $regex: `^${city.trim()}$`, $options: 'i' },
    });
    if (existing) {
      return res.status(400).json({
        message: 'A customer with this company name and city already exists',
        existingCustomer: existing,
      });
    }

    const cleanContacts = Array.isArray(contacts)
      ? contacts
          .map((c) => ({
            name: (c?.name || '').trim(),
            phone: (c?.phone || '').trim(),
            email: (c?.email || '').trim(),
          }))
          .filter((c) => c.name || c.phone || c.email)
      : [];

    const customer = await Customer.create({
      companyName,
      address,
      city,
      state,
      country,
      postalCode,
      gstin: gstin || '',
      contactNumber: contactNumber || cleanContacts[0]?.phone || '',
      contacts: cleanContacts,
    });

    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
};

const updateCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const fields = [
      'companyName',
      'address',
      'city',
      'state',
      'country',
      'postalCode',
      'gstin',
      'contactNumber',
      'contacts',
      'status',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) customer[f] = req.body[f];
    });

    await customer.save();
    res.json(customer);
  } catch (error) {
    next(error);
  }
};

module.exports = { getCustomers, getCustomerById, createCustomer, updateCustomer };

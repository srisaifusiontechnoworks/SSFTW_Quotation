const Quotation = require('../models/Quotation');
const QuotationSequence = require('../models/QuotationSequence');
const CompanySettings = require('../models/CompanySettings');
const Customer = require('../models/Customer');
const Salesperson = require('../models/Salesperson');
const PreparedByPerson = require('../models/PreparedByPerson');
const { calculateQuotationTotals } = require('../services/quotationCalculator');
const { generateQuotationPdf } = require('../exports/pdfGenerator');
const { generateQuotationExcel } = require('../exports/excelGenerator');

const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [total, thisMonth, drafts, finalized, recentQuotations] = await Promise.all([
      Quotation.countDocuments(),
      Quotation.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Quotation.countDocuments({ status: 'draft' }),
      Quotation.countDocuments({ status: 'finalized' }),
      Quotation.find()
        .select('quotationId customerSnapshot.companyName quotationDate totalAmount status createdAt')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    res.json({
      total,
      thisMonth,
      drafts,
      finalized,
      recentQuotations,
    });
  } catch (error) {
    next(error);
  }
};

const getQuotations = async (req, res, next) => {
  try {
    const { search, status, salespersonId, startDate, endDate } = req.query;
    const query = {};

    if (status) query.status = status;
    if (salespersonId) query.salespersonId = salespersonId;
    if (startDate || endDate) {
      query.quotationDate = {};
      if (startDate) query.quotationDate.$gte = new Date(startDate);
      if (endDate) query.quotationDate.$lte = new Date(endDate);
    }
    if (search) {
      query.$or = [
        { quotationId: { $regex: search, $options: 'i' } },
        { 'customerSnapshot.companyName': { $regex: search, $options: 'i' } },
      ];
    }

    const quotations = await Quotation.find(query)
      .select(
        'quotationId status quotationDate validUntil customerSnapshot.companyName salespersonSnapshot.name untaxedAmount taxAmount totalAmount currency version editedAt editedBy createdAt'
      )
      .sort({ createdAt: -1 });

    res.json(quotations);
  } catch (error) {
    next(error);
  }
};

const getQuotationById = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    res.json(quotation);
  } catch (error) {
    next(error);
  }
};

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const buildQuotationPayload = async (body, user) => {
  const settings = (await CompanySettings.findOne()) || (await CompanySettings.create({}));

  let customerSnapshot = body.customerSnapshot;
  if (body.customerId && !customerSnapshot) {
    const cust = await Customer.findById(body.customerId);
    if (!cust) throw new Error('Customer not found');
    customerSnapshot = {
      companyName: cust.companyName,
      address: cust.address,
      city: cust.city,
      state: cust.state,
      country: cust.country,
      postalCode: cust.postalCode,
      gstin: cust.gstin || '',
      contactNumber: cust.contactNumber || '',
    };
  }

  if (!customerSnapshot?.gstin || !GSTIN_REGEX.test(customerSnapshot.gstin.trim().toUpperCase())) {
    const err = new Error('Valid 15-character Customer GSTIN is required (e.g. 33AACCK7292H1ZF)');
    err.statusCode = 400;
    throw err;
  }
  customerSnapshot.gstin = customerSnapshot.gstin.trim().toUpperCase();

  let salespersonSnapshot = body.salespersonSnapshot;
  if (body.salespersonId && !salespersonSnapshot) {
    const sp = await Salesperson.findById(body.salespersonId);
    if (!sp) throw new Error('Salesperson not found');
    salespersonSnapshot = {
      name: sp.name,
      contactNumber: sp.contactNumber || '',
      email: sp.email || '',
    };
  }

  const preparedBySnapshot = {
    name: user.name,
    designation: user.role || '',
  };

  const calc = await calculateQuotationTotals({
    items: body.items || [],
    customerCountry: customerSnapshot?.country || 'India',
    customerState: customerSnapshot?.state || settings.state,
    companyState: settings.state,
  });

  return {
    quotationDate: body.quotationDate || new Date(),
    validUntil:
      body.validUntil ||
      new Date(Date.now() + (settings.defaultValidityDays || 30) * 24 * 60 * 60 * 1000),
    customerId: body.customerId || null,
    customerSnapshot,
    salespersonId: body.salespersonId || null,
    salespersonSnapshot,
    preparedById: body.preparedById || null,
    preparedBySnapshot,
    currency: body.currency || settings.defaultCurrency || 'INR',
    items: calc.calculatedItems,
    untaxedAmount: calc.untaxedAmount,
    appliedTaxes: calc.appliedTaxes,
    taxAmount: calc.taxAmount,
    totalAmount: calc.totalAmount,
    termsSnapshot: {
      termsAndConditions: settings.termsAndConditions,
      finalStatement: settings.finalStatement,
    },
    companySnapshot: {
      companyName: settings.companyName,
      addressLine1: settings.addressLine1,
      addressLine2: settings.addressLine2,
      city: settings.city,
      postalCode: settings.postalCode,
      state: settings.state,
      stateCode: settings.stateCode,
      country: settings.country,
      gstin: settings.gstin,
      logoData: settings.logoData,
    },
    createdBy: user._id,
  };
};

const createDraft = async (req, res, next) => {
  try {
    const payload = await buildQuotationPayload(req.body, req.user);
    const quotation = await Quotation.create({
      ...payload,
      status: 'draft',
    });
    res.status(201).json(quotation);
  } catch (error) {
    next(error);
  }
};

const updateDraft = async (req, res, next) => {
  try {
    const existing = await Quotation.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Quotation not found' });
    if (existing.status !== 'draft') {
      return res.status(400).json({
        message: 'Finalized or cancelled quotations cannot be modified. Duplicate to create a new revision.',
      });
    }

    const payload = await buildQuotationPayload(req.body, req.user);
    Object.assign(existing, payload);
    await existing.save();
    res.json(existing);
  } catch (error) {
    next(error);
  }
};

const updateFinalizedQuotation = async (req, res, next) => {
  try {
    const existing = await Quotation.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Quotation not found' });
    if (existing.status !== 'finalized') {
      return res.status(400).json({ message: 'Only finalized quotations can be edited via this endpoint.' });
    }

    const oldItems = existing.items || [];
    const oldTotal = Number(existing.totalAmount || 0);

    const payload = await buildQuotationPayload(req.body, req.user);
    const newItems = payload.items || [];
    const newTotal = Number(payload.totalAmount || 0);

    const changes = [];
    const oldMap = new Map(oldItems.map((i) => [String(i.productId), i]));
    const newMap = new Map(newItems.map((i) => [String(i.productId), i]));

    for (const [pid, item] of newMap.entries()) {
      if (!oldMap.has(pid)) {
        changes.push(`Added: ${item.productName} (Qty: ${item.quantity}, Amount: ₹${Number(item.lineAmount).toFixed(2)})`);
      } else {
        const oldItem = oldMap.get(pid);
        if (Number(oldItem.quantity) !== Number(item.quantity) || Number(oldItem.unitPrice) !== Number(item.unitPrice)) {
          changes.push(
            `Updated: ${item.productName} (Qty: ${oldItem.quantity} → ${item.quantity}, Price: ₹${oldItem.unitPrice} → ₹${item.unitPrice})`
          );
        }
      }
    }
    for (const [pid, item] of oldMap.entries()) {
      if (!newMap.has(pid)) {
        changes.push(`Removed: ${item.productName} (Qty: ${item.quantity})`);
      }
    }
    if (Math.abs(oldTotal - newTotal) > 0.01) {
      changes.push(`Total Amount: ₹${oldTotal.toFixed(2)} → ₹${newTotal.toFixed(2)}`);
    }
    if (changes.length === 0) {
      changes.push('Updated quotation details');
    }

    Object.assign(existing, payload);
    existing.editedAt = new Date();
    existing.editedBy = {
      userId: req.user._id,
      name: req.user.name,
    };
    existing.editHistory = existing.editHistory || [];
    existing.editHistory.push({
      editedAt: existing.editedAt,
      editedBy: req.user.name,
      changes,
    });

    await existing.save();
    res.json(existing);
  } catch (error) {
    next(error);
  }
};

const finalizeQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    if (quotation.status === 'finalized') {
      return res.status(400).json({ message: 'Quotation is already finalized' });
    }
    if (!quotation.items || quotation.items.length === 0) {
      return res.status(400).json({ message: 'Cannot finalize a quotation with no products' });
    }

    // Re-calculate authoritatively before finalizing
    const settings = (await CompanySettings.findOne()) || (await CompanySettings.create({}));
    const calc = await calculateQuotationTotals({
      items: quotation.items,
      customerCountry: quotation.customerSnapshot.country,
      customerState: quotation.customerSnapshot.state,
      companyState: settings.state,
    });

    quotation.items = calc.calculatedItems;
    quotation.untaxedAmount = calc.untaxedAmount;
    quotation.appliedTaxes = calc.appliedTaxes;
    quotation.taxAmount = calc.taxAmount;
    quotation.totalAmount = calc.totalAmount;

    if (!quotation.quotationId) {
      quotation.quotationId = await QuotationSequence.getNextQuotationId();
    }
    quotation.status = 'finalized';
    quotation.finalizedAt = new Date();

    await quotation.save();
    res.json(quotation);
  } catch (error) {
    next(error);
  }
};

const duplicateQuotation = async (req, res, next) => {
  try {
    const source = await Quotation.findById(req.params.id);
    if (!source) return res.status(404).json({ message: 'Quotation not found' });

    const obj = source.toObject();
    delete obj._id;
    delete obj.quotationId;
    delete obj.createdAt;
    delete obj.updatedAt;
    delete obj.finalizedAt;

    const duplicated = await Quotation.create({
      ...obj,
      status: 'draft',
      version: source.status === 'finalized' ? (source.version || 1) + 1 : 1,
      parentQuotationId: source._id,
      createdBy: req.user._id,
    });

    res.status(201).json(duplicated);
  } catch (error) {
    next(error);
  }
};

const cancelQuotation = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });
    quotation.status = 'cancelled';
    await quotation.save();
    res.json(quotation);
  } catch (error) {
    next(error);
  }
};

const downloadPdf = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });

    const pdfBuffer = await generateQuotationPdf(quotation);
    const filename = `${quotation.quotationId || 'DRAFT'}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.end(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

const downloadExcel = async (req, res, next) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return res.status(404).json({ message: 'Quotation not found' });

    const buffer = await generateQuotationExcel(quotation);
    const filename = `${quotation.quotationId || 'DRAFT'}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

const getNextQuotationId = async (req, res, next) => {
  try {
    const nextQuotationId = await QuotationSequence.peekNextQuotationId();
    res.json({ nextQuotationId });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNextQuotationId,
  getDashboardStats,
  getQuotations,
  getQuotationById,
  createDraft,
  updateDraft,
  updateFinalizedQuotation,
  finalizeQuotation,
  duplicateQuotation,
  cancelQuotation,
  downloadPdf,
  downloadExcel,
};

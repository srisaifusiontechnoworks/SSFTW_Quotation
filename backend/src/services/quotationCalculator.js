const TaxConfiguration = require('../models/TaxConfiguration');

const round2 = (num) => Math.round((Number(num) + Number.EPSILON) * 100) / 100;

const calculateQuotationTotals = async ({ items, customerCountry, customerState, companyState }) => {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      calculatedItems: [],
      untaxedAmount: 0,
      appliedTaxes: [],
      taxAmount: 0,
      totalAmount: 0,
    };
  }

  // Determine applicable tax rules from DB
  const country = (customerCountry || 'India').trim();
  let taxRules = [];

  if (country.toLowerCase() === 'india') {
    const isIntraState =
      (customerState || '').trim().toLowerCase() === (companyState || 'Tamil Nadu').trim().toLowerCase();
    const applicability = isIntraState ? 'intra_state' : 'inter_state';

    taxRules = await TaxConfiguration.find({
      country: { $regex: '^India$', $options: 'i' },
      status: 'active',
      applicability,
    }).sort({ taxType: 1 });
  } else {
    taxRules = await TaxConfiguration.find({
      country: { $regex: `^${country}$`, $options: 'i' },
      status: 'active',
    }).sort({ taxType: 1 });
  }

  const totalTaxRate = taxRules.reduce((sum, r) => sum + Number(r.taxPercentage || 0), 0);
  const taxLabel =
    taxRules.length > 0
      ? country.toLowerCase() === 'india'
        ? `GST ${totalTaxRate}%`
        : `${taxRules[0].taxName} ${totalTaxRate}%`
      : 'Tax 0%';

  let untaxedAmount = 0;

  const calculatedItems = items.map((item) => {
    const quantity = round2(item.quantity || 0);
    const unitPrice = round2(item.unitPrice || 0);
    // CRITICAL BUSINESS RULE: Breakup components are informational only; never add to unitPrice or lineAmount
    const lineAmount = round2(quantity * unitPrice);
    untaxedAmount = round2(untaxedAmount + lineAmount);

    return {
      productId: item.productId,
      productName: item.productName,
      description: item.description || '',
      drgNumber: item.drgNumber || '',
      hsnCode: item.hsnCode || '',
      quantity,
      unitPrice,
      taxLabel,
      taxPercentage: totalTaxRate,
      lineAmount,
      showBreakup: Boolean(item.showBreakup),
      breakupComponents: Array.isArray(item.breakupComponents)
        ? item.breakupComponents.map((b) => ({
            componentName: b.componentName,
            componentDescription: b.componentDescription || '',
            componentPrice: round2(b.componentPrice || 0),
          }))
        : [],
    };
  });

  const appliedTaxes = taxRules.map((rule) => {
    const taxAmount = round2((untaxedAmount * Number(rule.taxPercentage)) / 100);
    return {
      taxName: rule.taxName,
      taxType: rule.taxType,
      taxPercentage: Number(rule.taxPercentage),
      taxableAmount: untaxedAmount,
      taxAmount,
    };
  });

  const taxAmount = round2(appliedTaxes.reduce((sum, t) => sum + t.taxAmount, 0));
  const totalAmount = round2(untaxedAmount + taxAmount);

  return {
    calculatedItems,
    untaxedAmount,
    appliedTaxes,
    taxAmount,
    totalAmount,
  };
};

module.exports = { calculateQuotationTotals, round2 };

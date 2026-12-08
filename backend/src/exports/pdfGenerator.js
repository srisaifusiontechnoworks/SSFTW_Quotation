const chromium = require('@sparticuz/chromium');

const formatCurrency = (amount, currency = 'INR') => {
  const num = Number(amount || 0);
  const formatted = num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (currency === 'INR') return `₹ ${formatted}`;
  if (currency === 'SGD') return `S$ ${formatted}`;
  if (currency === 'AED') return `AED ${formatted}`;
  return `${currency} ${formatted}`;
};

const formatDate = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

const buildQuotationHtml = (q) => {
  const company = q.companySnapshot || {};
  const customer = q.customerSnapshot || {};
  const salesperson = q.salespersonSnapshot || {};
  const preparedBy = q.preparedBySnapshot || {};
  const terms = q.termsSnapshot || {};
  const currency = q.currency || 'INR';

  const logoHtml = company.logoData
    ? `<img src="${company.logoData}" alt="Company Logo" style="max-height: 64px; max-width: 180px; object-fit: contain;" />`
    : `<div style="font-weight: 800; font-size: 20px; letter-spacing: 0.5px; color: #111;">
         <span style="color:#d97706;">SRI SAI</span> FUSION
       </div>`;

  const itemsHtml = (q.items || [])
    .map((item) => {
      let descHtml = escapeHtml(item.description || item.productName);
      if (item.showBreakup && Array.isArray(item.breakupComponents) && item.breakupComponents.length > 0) {
        const breakupLines = item.breakupComponents
          .map(
            (b) =>
              `<div style="font-size: 9.5px; color: #374151; padding-left: 8px; margin-top: 2px;">• ${escapeHtml(
                b.componentName
              )}${b.componentDescription ? ` (${escapeHtml(b.componentDescription)})` : ''} – ${formatCurrency(
                b.componentPrice,
                currency
              )}</div>`
          )
          .join('');
        descHtml += `<div style="margin-top: 4px; border-top: 1px dashed #d1d5db; padding-top: 3px;">${breakupLines}</div>`;
      }

      return `
        <tr>
          <td>${escapeHtml(item.productName)}</td>
          <td>${descHtml}</td>
          <td>${escapeHtml(item.drgNumber)}</td>
          <td>${escapeHtml(item.hsnCode)}</td>
          <td class="right">${Number(item.quantity).toFixed(2)} Units</td>
          <td class="right">${Number(item.unitPrice).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}</td>
          <td class="right">${escapeHtml(item.taxLabel)}</td>
          <td class="right">${formatCurrency(item.lineAmount, currency)}</td>
        </tr>
      `;
    })
    .join('');

  const taxRowsHtml = (q.appliedTaxes || [])
    .map(
      (t) => `
      <tr class="tax-row">
        <td class="summary-label">${escapeHtml(t.taxName)} (${t.taxPercentage}%) on ${formatCurrency(
        t.taxableAmount,
        currency
      )}</td>
        <td class="summary-val">${formatCurrency(t.taxAmount, currency)}</td>
      </tr>
    `
    )
    .join('');

  const termsListHtml = (terms.termsAndConditions || [])
    .map((line) => `<div class="term-line">${escapeHtml(line)}</div>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    @page {
      size: A4;
      margin: 14mm 14mm 16mm 14mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
      font-size: 10.5px;
      color: #111827;
      margin: 0;
      padding: 0;
      line-height: 1.4;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 10px;
      border-bottom: 1px solid #d1d5db;
    }
    .company-details {
      text-align: right;
      font-size: 10px;
      line-height: 1.35;
      color: #1f2937;
    }
    .company-name {
      font-weight: 700;
      font-size: 11px;
      color: #111827;
    }
    .quote-title {
      font-size: 22px;
      font-weight: 500;
      color: #9a6b32;
      margin: 16px 0 12px 0;
    }
    .customer-box {
      border: 1px solid #1f2937;
      padding: 10px 12px;
      margin-bottom: 12px;
      font-size: 10px;
      line-height: 1.4;
    }
    .customer-box-title {
      font-weight: 700;
      margin-bottom: 4px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 14px;
      font-size: 10px;
    }
    .meta-label {
      font-weight: 700;
      color: #111827;
    }
    table.items-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 0;
      font-size: 10px;
    }
    table.items-table thead {
      display: table-header-group;
    }
    table.items-table tr {
      page-break-inside: avoid;
    }
    table.items-table th {
      border: 1px solid #1f2937;
      padding: 6px 6px;
      text-align: left;
      font-weight: 700;
      font-size: 9.5px;
      background-color: #ffffff;
      text-transform: uppercase;
    }
    table.items-table td {
      border: 1px solid #1f2937;
      padding: 6px 6px;
      vertical-align: top;
    }
    .right {
      text-align: right !important;
      white-space: nowrap;
    }
    .summary-wrapper {
      display: flex;
      justify-content: flex-end;
      margin-top: 8px;
      page-break-inside: avoid;
    }
    table.summary-table {
      width: 48%;
      border-collapse: collapse;
      font-size: 10px;
    }
    table.summary-table td {
      border: 1px solid #1f2937;
      padding: 5px 8px;
    }
    .summary-label {
      font-weight: 600;
    }
    .summary-val {
      text-align: right;
      white-space: nowrap;
      width: 110px;
    }
    .tax-row td {
      background-color: #e5e7eb;
    }
    .total-row td {
      background-color: #9a6b32;
      color: #ffffff;
      font-weight: 700;
      font-size: 11px;
    }
    .terms-section {
      margin-top: 18px;
      font-size: 9.5px;
      color: #374151;
      page-break-inside: avoid;
    }
    .terms-heading {
      font-weight: 700;
      color: #111827;
      margin-bottom: 4px;
      text-transform: uppercase;
    }
    .term-line {
      margin-bottom: 2px;
    }
    .final-statement {
      margin-top: 10px;
      font-weight: 700;
      color: #111827;
    }
    .prepared-by {
      margin-top: 16px;
      font-size: 10.5px;
      font-weight: 700;
      color: #111827;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">${logoHtml}</div>
    <div class="company-details">
      <div class="company-name">${escapeHtml(company.companyName || 'SRI SAI FUSION TECHNO WORKS')}</div>
      <div>${escapeHtml(company.addressLine1)}</div>
      <div>${escapeHtml(company.addressLine2)}</div>
      <div>${escapeHtml(company.city)} ${escapeHtml(company.postalCode)}</div>
      <div>${escapeHtml(company.state)} ${escapeHtml(company.stateCode)}</div>
      <div>${escapeHtml(company.country)}</div>
      <div>GSTIN: ${escapeHtml(company.gstin)}</div>
    </div>
  </div>

  <div class="quote-title">Quotation # ${escapeHtml(q.quotationId || 'DRAFT')}</div>

  <div class="customer-box">
    <div class="customer-box-title">Customer Address</div>
    <div><strong>${escapeHtml(customer.companyName)}</strong></div>
    <div>${escapeHtml(customer.address)}</div>
    <div>${escapeHtml(customer.city)} - ${escapeHtml(customer.postalCode)}</div>
    <div>${escapeHtml(customer.state)}</div>
    <div>${escapeHtml(customer.country)}</div>
    ${customer.gstin ? `<div>GSTIN: ${escapeHtml(customer.gstin)}</div>` : ''}
    ${customer.contactNumber ? `<div>Contact: ${escapeHtml(customer.contactNumber)}</div>` : ''}
  </div>

  <div class="meta-row">
    <div><span class="meta-label">Quotation Date:</span><br/>${formatDate(q.quotationDate)}</div>
    <div><span class="meta-label">Valid Until:</span><br/>${formatDate(q.validUntil)}</div>
    <div><span class="meta-label">Salesperson:</span><br/>${escapeHtml(salesperson.name)}</div>
  </div>

  <table class="items-table">
    <thead>
      <tr>
        <th style="width: 14%;">PRODUCT</th>
        <th style="width: 26%;">DESCRIPTION</th>
        <th style="width: 10%;">DRG NO</th>
        <th style="width: 10%;">HSN CODE</th>
        <th style="width: 10%;" class="right">QUANTITY</th>
        <th style="width: 10%;" class="right">UNIT PRICE</th>
        <th style="width: 9%;" class="right">TAXES</th>
        <th style="width: 11%;" class="right">AMOUNT</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
  </table>

  <div class="summary-wrapper">
    <table class="summary-table">
      <tr>
        <td class="summary-label">Untaxed Amount</td>
        <td class="summary-val">${formatCurrency(q.untaxedAmount, currency)}</td>
      </tr>
      ${taxRowsHtml}
      <tr class="total-row">
        <td>Total</td>
        <td class="summary-val">${formatCurrency(q.totalAmount, currency)}</td>
      </tr>
    </table>
  </div>

  <div class="terms-section">
    <div class="terms-heading">TERMS &amp; CONDITIONS</div>
    ${termsListHtml}
    ${terms.finalStatement ? `<div class="final-statement">${escapeHtml(terms.finalStatement)}</div>` : ''}
  </div>

  <div class="prepared-by">Prepared By: ${escapeHtml(preparedBy.name)}</div>
  ${
    q.editedAt
      ? `<div style="margin-top: 10px; padding: 8px 10px; border: 1px solid #d1d5db; background-color: #f9fafb; font-size: 9.5px;">
          <div><strong>Edited On:</strong> ${formatDate(q.editedAt)} &nbsp;|&nbsp; <strong>Edited By:</strong> ${escapeHtml(
          q.editedBy?.name || ''
        )}</div>
          ${
            q.editHistory && q.editHistory.length > 0
              ? `<div style="margin-top: 4px;"><strong>Revision Details:</strong><ul style="margin: 2px 0 0 16px; padding: 0;">${q.editHistory[
                  q.editHistory.length - 1
                ].changes
                  .map((c) => `<li>${escapeHtml(c)}</li>`)
                  .join('')}</ul></div>`
              : ''
          }
        </div>`
      : ''
  }
</body>
</html>`;
};

const getBrowserLaunchOptions = async () => {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_VERSION) {
    return {
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    };
  }

  return {
    executablePath:
      process.env.CHROME_EXECUTABLE_PATH ||
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  };
};

const generateQuotationPdf = async (quotation) => {
  const { default: puppeteer } = await import('puppeteer-core');
  const html = buildQuotationHtml(quotation);
  const browser = await puppeteer.launch(await getBrowserLaunchOptions());

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '14mm', right: '14mm', bottom: '16mm', left: '14mm' },
    });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
};

module.exports = { generateQuotationPdf, buildQuotationHtml };

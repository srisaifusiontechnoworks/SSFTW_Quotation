const ExcelJS = require('exceljs');

const formatDate = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const generateQuotationExcel = async (q) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'SRI SAI FUSION TECHNO WORKS';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Quotation', {
    pageSetup: {
      paperSize: 9, // A4
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });

  sheet.columns = [
    { width: 18 }, // A: PRODUCT
    { width: 32 }, // B: DESCRIPTION
    { width: 12 }, // C: DRG NO
    { width: 12 }, // D: HSN CODE
    { width: 14 }, // E: QUANTITY
    { width: 14 }, // F: UNIT PRICE
    { width: 12 }, // G: TAXES
    { width: 16 }, // H: AMOUNT
  ];

  const company = q.companySnapshot || {};
  const customer = q.customerSnapshot || {};
  const salesperson = q.salespersonSnapshot || {};
  const preparedBy = q.preparedBySnapshot || {};
  const terms = q.termsSnapshot || {};

  const thinBorder = {
    top: { style: 'thin', color: { argb: 'FF1F2937' } },
    left: { style: 'thin', color: { argb: 'FF1F2937' } },
    bottom: { style: 'thin', color: { argb: 'FF1F2937' } },
    right: { style: 'thin', color: { argb: 'FF1F2937' } },
  };

  // Header
  sheet.mergeCells('A1:H1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = company.companyName || 'SRI SAI FUSION TECHNO WORKS';
  titleCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF111827' } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  sheet.getRow(1).height = 26;

  sheet.mergeCells('A2:H2');
  const addrCell = sheet.getCell('A2');
  addrCell.value = `${company.addressLine1 || ''} ${company.addressLine2 || ''}, ${company.city || ''} - ${
    company.postalCode || ''
  }, ${company.state || ''}, ${company.country || ''} | GSTIN: ${company.gstin || ''}`;
  addrCell.font = { size: 9.5, color: { argb: 'FF111827' } };
  addrCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFACC15' } }; // Yellow accent
  addrCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  sheet.getRow(2).height = 22;

  // Quotation ID
  sheet.mergeCells('A4:H4');
  const qTitle = sheet.getCell('A4');
  qTitle.value = `Quotation # ${q.quotationId || 'DRAFT'}`;
  qTitle.font = { bold: true, size: 14, color: { argb: 'FF9A6B32' } };

  // Customer & Meta
  sheet.mergeCells('A6:D6');
  sheet.getCell('A6').value = 'Customer Address';
  sheet.getCell('A6').font = { bold: true, size: 10 };

  sheet.mergeCells('E6:H6');
  sheet.getCell('E6').value = 'Quotation Details';
  sheet.getCell('E6').font = { bold: true, size: 10 };

  sheet.mergeCells('A7:D10');
  const custCell = sheet.getCell('A7');
  custCell.value = [
    customer.companyName,
    customer.address,
    `${customer.city} - ${customer.postalCode}, ${customer.state}, ${customer.country}`,
    customer.gstin ? `GSTIN: ${customer.gstin}` : '',
    customer.contactNumber ? `Contact: ${customer.contactNumber}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  custCell.alignment = { vertical: 'top', wrapText: true };
  custCell.border = thinBorder;

  sheet.mergeCells('E7:H10');
  const metaCell = sheet.getCell('E7');
  metaCell.value = [
    `Quotation Date: ${formatDate(q.quotationDate)}`,
    `Valid Until: ${formatDate(q.validUntil)}`,
    `Salesperson: ${salesperson.name || ''}`,
    `Prepared By: ${preparedBy.name || ''}`,
  ].join('\n');
  metaCell.alignment = { vertical: 'top', wrapText: true };
  metaCell.border = thinBorder;
  sheet.getRow(7).height = 18;
  sheet.getRow(8).height = 18;
  sheet.getRow(9).height = 18;
  sheet.getRow(10).height = 18;

  // Table Header
  const headerRowIdx = 12;
  const headers = ['PRODUCT', 'DESCRIPTION', 'DRG NO', 'HSN CODE', 'QUANTITY', 'UNIT PRICE', 'TAXES', 'AMOUNT'];
  const headerRow = sheet.getRow(headerRowIdx);
  headerRow.values = headers;
  headerRow.height = 22;
  headerRow.eachCell((cell, colNumber) => {
    cell.font = { bold: true, size: 9.5, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF111827' } };
    cell.border = thinBorder;
    cell.alignment = {
      horizontal: colNumber >= 5 ? 'right' : 'left',
      vertical: 'middle',
    };
  });

  // Items
  let currentRow = headerRowIdx + 1;
  const firstItemRow = currentRow;

  (q.items || []).forEach((item) => {
    let desc = item.description || item.productName;
    if (item.showBreakup && Array.isArray(item.breakupComponents) && item.breakupComponents.length > 0) {
      const breakupText = item.breakupComponents
        .map(
          (b) =>
            `• ${b.componentName}${b.componentDescription ? ` (${b.componentDescription})` : ''} – ${Number(
              b.componentPrice
            ).toFixed(2)}`
        )
        .join('\n');
      desc = `${desc}\n${breakupText}`;
    }

    const row = sheet.getRow(currentRow);
    row.getCell(1).value = item.productName;
    row.getCell(2).value = desc;
    row.getCell(3).value = item.drgNumber || '';
    row.getCell(4).value = item.hsnCode || '';
    row.getCell(5).value = Number(item.quantity);
    row.getCell(5).numFmt = '0.00" Units"';
    row.getCell(6).value = Number(item.unitPrice);
    row.getCell(6).numFmt = '#,##0.00';
    row.getCell(7).value = item.taxLabel || '';
    row.getCell(8).value = { formula: `E${currentRow}*F${currentRow}`, result: Number(item.lineAmount) };
    row.getCell(8).numFmt = '#,##0.00';

    row.eachCell((cell, colNumber) => {
      cell.border = thinBorder;
      cell.font = { size: 9.5 };
      cell.alignment = {
        horizontal: colNumber >= 5 ? 'right' : 'left',
        vertical: 'top',
        wrapText: true,
      };
    });

    currentRow++;
  });

  const lastItemRow = Math.max(firstItemRow, currentRow - 1);
  currentRow += 1;

  // Tax Summary
  const untaxedRowIdx = currentRow;
  sheet.mergeCells(`F${untaxedRowIdx}:G${untaxedRowIdx}`);
  sheet.getCell(`F${untaxedRowIdx}`).value = 'Untaxed Amount';
  sheet.getCell(`F${untaxedRowIdx}`).font = { bold: true, size: 10 };
  sheet.getCell(`F${untaxedRowIdx}`).border = thinBorder;
  sheet.getCell(`G${untaxedRowIdx}`).border = thinBorder;
  sheet.getCell(`H${untaxedRowIdx}`).value = {
    formula: `SUM(H${firstItemRow}:H${lastItemRow})`,
    result: Number(q.untaxedAmount),
  };
  sheet.getCell(`H${untaxedRowIdx}`).numFmt = '#,##0.00';
  sheet.getCell(`H${untaxedRowIdx}`).font = { bold: true, size: 10 };
  sheet.getCell(`H${untaxedRowIdx}`).border = thinBorder;
  sheet.getCell(`H${untaxedRowIdx}`).alignment = { horizontal: 'right' };
  currentRow++;

  const firstTaxRow = currentRow;
  (q.appliedTaxes || []).forEach((t) => {
    sheet.mergeCells(`F${currentRow}:G${currentRow}`);
    const labelCell = sheet.getCell(`F${currentRow}`);
    labelCell.value = `${t.taxName} (${t.taxPercentage}%)`;
    labelCell.font = { size: 9.5 };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } };
    labelCell.border = thinBorder;
    sheet.getCell(`G${currentRow}`).border = thinBorder;

    const valCell = sheet.getCell(`H${currentRow}`);
    valCell.value = {
      formula: `ROUND(H${untaxedRowIdx}*${t.taxPercentage}/100, 2)`,
      result: Number(t.taxAmount),
    };
    valCell.numFmt = '#,##0.00';
    valCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } };
    valCell.border = thinBorder;
    valCell.alignment = { horizontal: 'right' };
    currentRow++;
  });
  const lastTaxRow = currentRow - 1;

  // Total Row
  const totalRowIdx = currentRow;
  sheet.mergeCells(`F${totalRowIdx}:G${totalRowIdx}`);
  const totalLabel = sheet.getCell(`F${totalRowIdx}`);
  totalLabel.value = 'Total';
  totalLabel.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
  totalLabel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF9A6B32' } };
  totalLabel.border = thinBorder;
  sheet.getCell(`G${totalRowIdx}`).border = thinBorder;

  const totalVal = sheet.getCell(`H${totalRowIdx}`);
  const totalFormula =
    lastTaxRow >= firstTaxRow
      ? `H${untaxedRowIdx}+SUM(H${firstTaxRow}:H${lastTaxRow})`
      : `H${untaxedRowIdx}`;
  totalVal.value = { formula: totalFormula, result: Number(q.totalAmount) };
  totalVal.numFmt = '#,##0.00';
  totalVal.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
  totalVal.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF9A6B32' } };
  totalVal.border = thinBorder;
  totalVal.alignment = { horizontal: 'right' };

  currentRow += 2;

  // Terms & Conditions
  sheet.getCell(`A${currentRow}`).value = 'TERMS & CONDITIONS';
  sheet.getCell(`A${currentRow}`).font = { bold: true, size: 10 };
  currentRow++;

  (terms.termsAndConditions || []).forEach((line) => {
    sheet.mergeCells(`A${currentRow}:H${currentRow}`);
    const c = sheet.getCell(`A${currentRow}`);
    c.value = line;
    c.font = { size: 9 };
    currentRow++;
  });

  if (terms.finalStatement) {
    currentRow++;
    sheet.mergeCells(`A${currentRow}:H${currentRow}`);
    const stmt = sheet.getCell(`A${currentRow}`);
    stmt.value = terms.finalStatement;
    stmt.font = { bold: true, size: 9.5 };
    currentRow++;
  }

  currentRow++;
  sheet.mergeCells(`A${currentRow}:H${currentRow}`);
  const prepCell = sheet.getCell(`A${currentRow}`);
  prepCell.value = `Prepared By: ${preparedBy.name || ''}`;
  prepCell.font = { bold: true, size: 10 };

  if (q.editedAt) {
    currentRow++;
    sheet.mergeCells(`A${currentRow}:H${currentRow}`);
    const editCell = sheet.getCell(`A${currentRow}`);
    editCell.value = `Edited On: ${formatDate(q.editedAt)} | Edited By: ${q.editedBy?.name || ''}`;
    editCell.font = { bold: true, size: 9.5, color: { argb: 'FF374151' } };

    if (q.editHistory && q.editHistory.length > 0) {
      const latestChanges = q.editHistory[q.editHistory.length - 1].changes || [];
      latestChanges.forEach((c) => {
        currentRow++;
        sheet.mergeCells(`A${currentRow}:H${currentRow}`);
        const chCell = sheet.getCell(`A${currentRow}`);
        chCell.value = `• ${c}`;
        chCell.font = { size: 9, color: { argb: 'FF4B5563' } };
      });
    }
  }

  sheet.views = [{ state: 'frozen', ySplit: headerRowIdx }];
  sheet.pageSetup.printArea = `A1:H${currentRow}`;

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

module.exports = { generateQuotationExcel };

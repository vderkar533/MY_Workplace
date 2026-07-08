const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const asyncHandler = require('../utils/asyncHandler');
const ticketService = require('../services/ticketService');

async function getRows(req) {
  const result = await ticketService.listTickets({
    ...req.query,
    page: 1,
    limit: 10000,
    offset: 0,
    sortBy: 'CreatedDate',
    sortOrder: 'DESC'
  }, req.user);
  return result.rows;
}

exports.excel = asyncHandler(async (req, res) => {
  const rows = await getRows(req);
  const total = rows.length;

  const statusMap = {};
  const priorityMap = {};
  const categoryMap = {};

  rows.forEach((r) => {
    statusMap[r.StatusName] = (statusMap[r.StatusName] || 0) + 1;
    priorityMap[r.PriorityName] = (priorityMap[r.PriorityName] || 0) + 1;
    categoryMap[r.CategoryName] = (categoryMap[r.CategoryName] || 0) + 1;
  });

  const workbook = new ExcelJS.Workbook();
  const summarySheet = workbook.addWorksheet('Summary');
  const detailsSheet = workbook.addWorksheet('Tickets');

  // Summary Sheet Configuration
  summarySheet.views = [{ showGridLines: true }];

  // Title Block
  summarySheet.mergeCells('B2:J2');
  const titleCell = summarySheet.getCell('B2');
  titleCell.value = 'HR TICKETING SYSTEM - OPERATIONS DASHBOARD';
  titleCell.font = { name: 'Segoe UI', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };

  // KPI Block Header Styling helper
  const applyKpiStyle = (headerRef, valueRef, label, value, color) => {
    const hCell = summarySheet.getCell(headerRef);
    hCell.value = label;
    hCell.font = { name: 'Segoe UI', size: 9, bold: true, color: { argb: 'FF595959' } };
    hCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
    hCell.alignment = { horizontal: 'center', vertical: 'middle' };

    const vCell = summarySheet.getCell(valueRef);
    vCell.value = value;
    vCell.font = { name: 'Segoe UI', size: 16, bold: true, color: { argb: color } };
    vCell.alignment = { horizontal: 'center', vertical: 'middle' };

    [hCell, vCell].forEach((cell) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD9D9D9' } },
        left: { style: 'thin', color: { argb: 'FFD9D9D9' } },
        bottom: { style: 'thin', color: { argb: 'FFD9D9D9' } },
        right: { style: 'thin', color: { argb: 'FFD9D9D9' } }
      };
    });
  };

  const resolvedCount = (statusMap['Resolved'] || 0) + (statusMap['Closed'] || 0);
  const openCount = total - resolvedCount;

  applyKpiStyle('B4', 'B5', 'TOTAL TICKETS', total, 'FF1F4E78');
  applyKpiStyle('D4', 'D5', 'RESOLVED / CLOSED', resolvedCount, 'FF2E7D32');
  applyKpiStyle('F4', 'F5', 'OPEN / PENDING', openCount, 'FFD32F2F');

  // Breakdown Tables
  const drawBreakdownTable = (startCol, startRow, title, dataMap) => {
    const headerCell = summarySheet.getCell(`${startCol}${startRow}`);
    headerCell.value = title;
    headerCell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    headerCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
    headerCell.alignment = { horizontal: 'center' };

    const nextCol = String.fromCharCode(startCol.charCodeAt(0) + 1);
    const countCell = summarySheet.getCell(`${nextCol}${startRow}`);
    countCell.value = 'Count';
    countCell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    countCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
    countCell.alignment = { horizontal: 'center' };

    let rIdx = startRow + 1;
    Object.entries(dataMap).forEach(([key, count]) => {
      const kCell = summarySheet.getCell(`${startCol}${rIdx}`);
      const cCell = summarySheet.getCell(`${nextCol}${rIdx}`);
      kCell.value = key;
      cCell.value = count;
      kCell.font = { name: 'Segoe UI', size: 9 };
      cCell.font = { name: 'Segoe UI', size: 9 };
      cCell.alignment = { horizontal: 'left' };
      cCell.alignment = { horizontal: 'center' };
      
      [kCell, cCell].forEach((c) => {
        c.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
        };
      });
      rIdx++;
    });
  };

  drawBreakdownTable('B', 8, 'Status', statusMap);
  drawBreakdownTable('E', 8, 'Priority', priorityMap);
  drawBreakdownTable('H', 8, 'Category', categoryMap);

  summarySheet.getColumn('B').width = 20;
  summarySheet.getColumn('C').width = 12;
  summarySheet.getColumn('E').width = 16;
  summarySheet.getColumn('F').width = 12;
  summarySheet.getColumn('H').width = 24;
  summarySheet.getColumn('I').width = 12;

  // Details Sheet Configuration
  detailsSheet.columns = [
    { header: 'Ticket Number', key: 'TicketNumber', width: 18 },
    { header: 'Employee Name', key: 'EmployeeName', width: 24 },
    { header: 'Category', key: 'CategoryName', width: 24 },
    { header: 'Subcategory', key: 'SubCategoryName', width: 26 },
    { header: 'Priority', key: 'PriorityName', width: 12 },
    { header: 'Status', key: 'StatusName', width: 14 },
    { header: 'Created Date', key: 'CreatedDate', width: 16 },
    { header: 'Resolution Due', key: 'ResolutionDue', width: 16 }
  ];

  detailsSheet.addRows(rows.map(r => ({
    ...r,
    CreatedDate: r.CreatedDate ? new Date(r.CreatedDate).toLocaleDateString() : '-',
    ResolutionDue: r.ResolutionDue ? new Date(r.ResolutionDue).toLocaleDateString() : '-'
  })));

  // Details Sheet Headers Styling
  detailsSheet.getRow(1).font = { name: 'Segoe UI', bold: true, color: { argb: 'FFFFFFFF' } };
  detailsSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
  detailsSheet.getRow(1).alignment = { horizontal: 'center', vertical: 'middle' };
  detailsSheet.getRow(1).height = 24;

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=hr-ticket-report.xlsx');
  await workbook.xlsx.write(res);
  res.end();
});

exports.pdf = asyncHandler(async (req, res) => {
  const rows = await getRows(req);
  const total = rows.length;

  const statusMap = {};
  const priorityMap = {};
  const categoryMap = {};

  rows.forEach((r) => {
    statusMap[r.StatusName] = (statusMap[r.StatusName] || 0) + 1;
    priorityMap[r.PriorityName] = (priorityMap[r.PriorityName] || 0) + 1;
    categoryMap[r.CategoryName] = (categoryMap[r.CategoryName] || 0) + 1;
  });

  const resolvedCount = (statusMap['Resolved'] || 0) + (statusMap['Closed'] || 0);
  const openCount = total - resolvedCount;

  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=hr-ticket-report.pdf');
  doc.pipe(res);

  // Cover / Executive Summary Header Block
  doc.rect(40, 40, 515, 60).fill('#1f4e78');
  doc.fillColor('#ffffff').fontSize(18).text('HR TICKETING PERFORMANCE SUMMARY', 55, 52, { bold: true });
  doc.fontSize(9).text(`Generated on ${new Date().toLocaleDateString()} | Target Coverage: Operational Metrics`, 55, 78);

  // KPI Dashboard Cards
  // KPI 1: Total
  doc.roundedRect(40, 115, 155, 55, 4).fill('#f1f5f9');
  doc.fillColor('#475569').fontSize(8).text('TOTAL TICKETS CREATED', 50, 125);
  doc.fillColor('#1f4e78').fontSize(18).text(String(total), 50, 140, { bold: true });

  // KPI 2: Resolved
  doc.roundedRect(220, 115, 155, 55, 4).fill('#e8f5e9');
  doc.fillColor('#2e7d32').fontSize(8).text('RESOLVED OR CLOSED', 230, 125);
  doc.fillColor('#2e7d32').fontSize(18).text(String(resolvedCount), 230, 140, { bold: true });

  // KPI 3: Open
  doc.roundedRect(400, 115, 155, 55, 4).fill('#ffebee');
  doc.fillColor('#c62828').fontSize(8).text('PENDING RESOLUTION', 410, 125);
  doc.fillColor('#c62828').fontSize(18).text(String(openCount), 410, 140, { bold: true });

  // Pictorial Bar Chart for Category Breakdown
  doc.fillColor('#1f4e78').fontSize(12).text('Ticket Breakdown by Category (Top 5)', 40, 195, { bold: true });
  
  const sortedCategories = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  let chartY = 220;
  sortedCategories.forEach(([categoryName, count]) => {
    const percentage = total > 0 ? (count / total) : 0;
    const barWidth = 280 * percentage;

    // Label
    doc.fillColor('#334155').fontSize(9).text(categoryName, 40, chartY);

    // Track background
    doc.roundedRect(180, chartY - 2, 280, 10, 3).fill('#e2e8f0');

    // Colored Fill
    if (barWidth > 0) {
      doc.roundedRect(180, chartY - 2, barWidth, 10, 3).fill('#1f4e78');
    }

    // Label Value
    doc.fillColor('#334155').fontSize(9).text(`${count} (${Math.round(percentage * 100)}%)`, 470, chartY);
    chartY += 24;
  });

  // Pictorial Bar Chart for Status Breakdown
  doc.fillColor('#1f4e78').fontSize(12).text('Ticket Breakdown by Status', 40, 360, { bold: true });

  let statusY = 385;
  Object.entries(statusMap).forEach(([statusName, count]) => {
    const percentage = total > 0 ? (count / total) : 0;
    const barWidth = 280 * percentage;

    // Label
    doc.fillColor('#334155').fontSize(9).text(statusName, 40, statusY);

    // Track background
    doc.roundedRect(180, statusY - 2, 280, 10, 3).fill('#e2e8f0');

    // Colored Fill (Conditional coloring)
    if (barWidth > 0) {
      let color = '#475569';
      if (['Resolved', 'Closed'].includes(statusName)) color = '#2e7d32';
      else if (['Open', 'Reopened'].includes(statusName)) color = '#c62828';
      else if (['Assigned', 'In Progress', 'On Hold'].includes(statusName)) color = '#ed6c02';

      doc.roundedRect(180, statusY - 2, barWidth, 10, 3).fill(color);
    }

    doc.fillColor('#334155').fontSize(9).text(`${count} (${Math.round(percentage * 100)}%)`, 470, statusY);
    statusY += 24;
  });

  // Detailed Register Section (Page 2)
  doc.addPage();
  doc.fillColor('#1f4e78').fontSize(14).text('Detailed Operations Ticket Register', 40, 40, { bold: true });
  doc.moveDown(1);

  let tableY = 70;
  
  const drawHeaders = (y) => {
    doc.rect(40, y, 515, 20).fill('#1f4e78');
    doc.fillColor('#ffffff').fontSize(8);
    doc.text('Ticket #', 45, y + 6, { width: 70 });
    doc.text('Employee', 120, y + 6, { width: 100 });
    doc.text('Category', 225, y + 6, { width: 110 });
    doc.text('Priority', 345, y + 6, { width: 50 });
    doc.text('Status', 405, y + 6, { width: 60 });
    doc.text('Created Date', 475, y + 6, { width: 75 });
  };

  drawHeaders(tableY);
  tableY += 20;

  rows.slice(0, 200).forEach((r) => {
    if (tableY > 750) {
      doc.addPage();
      tableY = 40;
      drawHeaders(tableY);
      tableY += 20;
    }

    // Zebra shading
    if (Math.floor(tableY / 20) % 2 === 0) {
      doc.rect(40, tableY, 515, 20).fill('#f8fafc');
    }

    doc.fillColor('#334155').fontSize(7.5);
    doc.text(r.TicketNumber || '', 45, tableY + 6, { width: 70 });
    doc.text(r.EmployeeName || '', 120, tableY + 6, { width: 100 });
    doc.text(r.CategoryName || '', 225, tableY + 6, { width: 110 });
    doc.text(r.PriorityName || '', 345, tableY + 6, { width: 50 });
    doc.text(r.StatusName || '', 405, tableY + 6, { width: 60 });
    doc.text(r.CreatedDate ? new Date(r.CreatedDate).toLocaleDateString() : '-', 475, tableY + 6, { width: 75 });

    tableY += 20;
  });

  doc.end();
});

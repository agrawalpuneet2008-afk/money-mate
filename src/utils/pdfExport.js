import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Format INR cleanly for standard jsPDF fonts (avoids missing Unicode Rupee glyph).
 */
function formatRs(amount) {
  const num = Math.round((Number(amount) || 0) * 100) / 100;
  return (
    'Rs. ' +
    new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: num % 1 === 0 ? 0 : 2,
    }).format(num)
  );
}

/**
 * Generate and download a structured End-of-Month Expense Summary PDF using jsPDF + autoTable.
 */
export function downloadMonthlySummaryPDF({
  summary,
  userProfile,
  dailyLimit,
}) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  const studentName = userProfile?.name || 'Student';
  const roomNumber = userProfile?.roomNumber || 'Hostel Room';

  // 1. Header Banner (Deep Forest #143326 + Warm Linen accent)
  doc.setFillColor(20, 51, 38); // #143326
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setFillColor(27, 67, 50); // #1B4332
  doc.rect(0, 32.5, pageWidth, 1.5, 'F');

  doc.setTextColor(250, 249, 246); // #FAF9F6
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Money Mate', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(236, 253, 245); // #ECFDF5
  doc.text('Monthly Hostel Expense Summary Report (budget_mate)', margin, 21);

  // Right-aligned student & month metadata
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(summary.monthLabel, pageWidth - margin, 13, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(230, 228, 221); // #E6E4DD
  doc.text(`${studentName}  |  ${roomNumber}`, pageWidth - margin, 20, {
    align: 'right',
  });
  doc.setFontSize(8);
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-IN')}`,
    pageWidth - margin,
    26.5,
    { align: 'right' }
  );

  // 2. Overview Summary Cards (4 boxes)
  const topY = 42;
  const gap = 4;
  const boxW = (pageWidth - margin * 2 - gap * 3) / 4;
  const boxH = 22;

  const drawOverviewCard = (x, label, value, sub, options = {}) => {
    const fill = options.fill || [250, 249, 246]; // #FAF9F6
    const border = options.border || [230, 228, 221]; // #E6E4DD
    const titleColor = options.titleColor || [87, 83, 78]; // #57534E
    const valueColor = options.valueColor || [24, 24, 27]; // #18181B

    doc.setFillColor(...fill);
    doc.setDrawColor(...border);
    doc.roundedRect(x, topY, boxW, boxH, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...titleColor);
    doc.text(label.toUpperCase(), x + 3, topY + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...valueColor);
    doc.text(value, x + 3, topY + 13.5, { maxWidth: boxW - 6 });

    if (sub) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(...titleColor);
      doc.text(sub, x + 3, topY + 19, { maxWidth: boxW - 6 });
    }
  };

  drawOverviewCard(
    margin,
    'Total Spent',
    formatRs(summary.totalSpent),
    `${summary.transactionCount} entries`
  );

  drawOverviewCard(
    margin + (boxW + gap),
    'Avg Daily Spend',
    formatRs(summary.avgDailySpend),
    `Over ${summary.elapsedDays} days`
  );

  drawOverviewCard(
    margin + (boxW + gap) * 2,
    'Daily / Monthly Limit',
    formatRs(dailyLimit),
    `Budget: ${formatRs(summary.monthlyBudget)}`
  );

  // Highlight Most Expensive Category box in Brick Crimson (#B91C1C) & Rose Wash (#FEF2F2)
  const highestLabel = summary.highestCategory
    ? summary.highestCategory.label
    : 'None';
  const highestSub = summary.highestCategory
    ? `${formatRs(summary.highestCategory.amount)} (${summary.highestCategory.percentage}%)`
    : 'No spending logged';

  drawOverviewCard(
    margin + (boxW + gap) * 3,
    'Most Expensive Category',
    highestLabel,
    highestSub,
    {
      fill: [254, 242, 242], // #FEF2F2
      border: [254, 202, 202], // #FECACA
      titleColor: [185, 28, 28], // #B91C1C
      valueColor: [185, 28, 28], // #B91C1C
    }
  );

  // 3. Category Breakdown Table
  let currentY = topY + boxH + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  doc.text('Category Breakdown', margin, currentY);

  const highestId = summary.highestCategory?.id || null;

  const categoryTableRows = summary.categoryRows.map((row) => [
    row.isHighest ? `${row.label}  [HIGHEST SPEND]` : row.label,
    String(row.count),
    formatRs(row.amount),
    `${row.percentage}%`,
  ]);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: margin, right: margin },
    head: [['Category', 'Entries', 'Total Spent', 'Share (%)']],
    body: categoryTableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [24, 24, 27], // #18181B Charcoal Ink
      textColor: [250, 249, 246],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [24, 24, 27],
      lineColor: [230, 228, 221],
    },
    columnStyles: {
      1: { halign: 'center', cellWidth: 22 },
      2: { halign: 'right', cellWidth: 36 },
      3: { halign: 'right', cellWidth: 26 },
    },
    didParseCell(data) {
      if (data.section === 'body') {
        const rowData = summary.categoryRows[data.row.index];
        if (rowData && highestId && rowData.id === highestId) {
          data.cell.styles.fillColor = [254, 242, 242]; // #FEF2F2
          data.cell.styles.textColor = [185, 28, 28]; // #B91C1C
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });

  // 4. Complete Date-Wise Daily Expense Record
  currentY = (doc.lastAutoTable?.finalY || currentY + 40) + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  doc.text(
    `Date-Wise Daily Expense Record (${summary.monthLabel})`,
    margin,
    currentY
  );

  const recordRows =
    summary.chronologicalRecords.length > 0
      ? summary.chronologicalRecords.map((item) => [
          item.dateLabel,
          item.timeLabel,
          item.category,
          item.note,
          formatRs(item.amount),
        ])
      : [['-', '-', '-', 'No expenses recorded for this month.', 'Rs. 0']];

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: margin, right: margin },
    head: [['Date', 'Time', 'Category', 'Note / Description', 'Amount']],
    body: recordRows,
    foot: [
      ['', '', '', 'Total Monthly Spent', formatRs(summary.totalSpent)],
    ],
    theme: 'striped',
    headStyles: {
      fillColor: [27, 67, 50], // #1B4332 Deep Forest
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    footStyles: {
      fillColor: [245, 243, 238], // #F5F3EE Warm Linen
      textColor: [24, 24, 27],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [24, 24, 27],
    },
    columnStyles: {
      0: { cellWidth: 26 },
      1: { cellWidth: 19 },
      2: { cellWidth: 30 },
      4: { halign: 'right', cellWidth: 28 },
    },
  });

  doc.save(`Money-Mate-Monthly-Summary-${summary.monthKey}.pdf`);
}

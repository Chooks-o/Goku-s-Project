import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateAttendancePDF = (
  attendanceData,
  filters,
  searchQuery,
  stats,
  isAdmin = false
) => {
  const doc = new jsPDF();

  // University Header
  doc.setFontSize(20);
  doc.setTextColor(40, 53, 147);
  doc.text('UNIVERSITY OF BENIN', 105, 15, null, null, 'center');

  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('ATTENDANCE REPORT', 105, 25, null, null, 'center');

  // Report Date
  doc.setFontSize(10);
  doc.text(
    `Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
    105,
    32,
    null,
    null,
    'center'
  );

  let yPosition = 45;

  // Filters and Search Info
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);

  // Date Range
  if (filters.startDate && filters.endDate) {
    const startDate = new Date(filters.startDate).toLocaleDateString();
    const endDate = new Date(filters.endDate).toLocaleDateString();
    doc.text(`Date Range: ${startDate} to ${endDate}`, 14, yPosition);
    yPosition += 7;
  }

  // Department Filter
  if (filters.department) {
    doc.text(`Department: ${filters.department}`, 14, yPosition);
    yPosition += 7;
  }

  // Search Query
  if (searchQuery) {
    doc.text(`Search: "${searchQuery}"`, 14, yPosition);
    yPosition += 7;
  }

  // Statistics
  doc.text(
    `Total Records: ${stats.total} | Present: ${stats.present} | Late: ${stats.late} | Absent: ${stats.absent}`,
    14,
    yPosition
  );
  yPosition += 15;

  // Table Headers
  const headers = [];
  if (isAdmin) {
    headers.push('Employee Name', 'Employee ID', 'Department');
  }
  headers.push(
    'Date',
    'Clock In',
    'Clock Out',
    'Status',
    'Late Minutes',
    'Location'
  );

  // Table Data
  const tableData = attendanceData.map((record) => {
    const row = [];
    if (isAdmin) {
      row.push(
        record.name || 'N/A',
        record.employee_id || 'N/A',
        record.department || 'N/A'
      );
    }

    row.push(
      new Date(record.clock_in).toLocaleDateString(),
      new Date(record.clock_in).toLocaleTimeString(),
      record.clock_out
        ? new Date(record.clock_out).toLocaleTimeString()
        : 'Not clocked out',
      record.status.replace('_', ' ').toUpperCase(),
      record.late_minutes > 0 ? `${record.late_minutes} min` : '-',
      record.location || 'Manual'
    );

    return row;
  });

  // Generate Table
  doc.autoTable({
    startY: yPosition,
    head: [headers],
    body: tableData,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: {
      fillColor: [40, 53, 147],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [240, 240, 240],
    },
    margin: { top: yPosition + 10 },
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(
      `Page ${i} of ${pageCount}`,
      105,
      doc.internal.pageSize.height - 10,
      null,
      null,
      'center'
    );
  }

  return doc;
};

export const downloadAttendancePDF = (
  attendanceData,
  filters,
  searchQuery,
  stats,
  isAdmin = false,
  filename = 'attendance-report'
) => {
  const doc = generateAttendancePDF(
    attendanceData,
    filters,
    searchQuery,
    stats,
    isAdmin
  );
  doc.save(`${filename}-${new Date().toISOString().split('T')[0]}.pdf`);
};

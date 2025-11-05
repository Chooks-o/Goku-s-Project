export const exportToCSV = (data, headers, filename = 'export') => {
  if (!data || data.length === 0) {
    console.warn('No data to export');
    return;
  }

  // Create CSV content
  const csvHeaders = headers.map((header) => `"${header.label}"`).join(',');
  const csvRows = data.map((row) => {
    return headers
      .map((header) => {
        const value = row[header.key];
        // Handle nested objects and arrays
        if (value === null || value === undefined) {
          return '';
        }
        if (typeof value === 'object') {
          return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
        }
        return `"${String(value).replace(/"/g, '""')}"`;
      })
      .join(',');
  });

  const csvContent = [csvHeaders, ...csvRows].join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute(
    'download',
    `${filename}-${new Date().toISOString().split('T')[0]}.csv`
  );
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Specific export functions for different data types
export const exportAttendanceToCSV = (attendanceData, isAdmin = false) => {
  const headers = [];

  if (isAdmin) {
    headers.push(
      { key: 'name', label: 'Employee Name' },
      { key: 'employee_id', label: 'Employee ID' },
      { key: 'department', label: 'Department' }
    );
  }

  headers.push(
    { key: 'date', label: 'Date' },
    { key: 'clock_in', label: 'Clock In' },
    { key: 'clock_out', label: 'Clock Out' },
    { key: 'status', label: 'Status' },
    { key: 'late_minutes', label: 'Late Minutes' },
    { key: 'location', label: 'Location' }
  );

  const formattedData = attendanceData.map((record) => {
    const row = {};

    if (isAdmin) {
      row.name = record.name || 'N/A';
      row.employee_id = record.employee_id || 'N/A';
      row.department = record.department || 'N/A';
    }

    row.date = new Date(record.clock_in).toLocaleDateString();
    row.clock_in = new Date(record.clock_in).toLocaleTimeString();
    row.clock_out = record.clock_out
      ? new Date(record.clock_out).toLocaleTimeString()
      : 'Not clocked out';
    row.status = record.status.replace('_', ' ').toUpperCase();
    row.late_minutes =
      record.late_minutes > 0 ? `${record.late_minutes} minutes` : '0';
    row.location = record.location || 'Manual';

    return row;
  });

  exportToCSV(formattedData, headers, 'attendance-report');
};

export const exportUsersToCSV = (usersData) => {
  const headers = [
    { key: 'employee_id', label: 'Employee ID' },
    { key: 'name', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'department', label: 'Department' },
    { key: 'position', label: 'Position' },
    { key: 'created_at', label: 'Created Date' },
  ];

  const formattedData = usersData.map((user) => ({
    employee_id: user.employee_id,
    name: user.name,
    email: user.email,
    role: user.role.toUpperCase(),
    department: user.department || 'Not specified',
    position: user.position || 'Not specified',
    created_at: user.created_at
      ? new Date(user.created_at).toLocaleDateString()
      : 'Unknown',
  }));

  exportToCSV(formattedData, headers, 'users-report');
};

// Bulk user import template
export const downloadUserImportTemplate = () => {
  const templateHeaders = [
    'employee_id',
    'name',
    'email',
    'role',
    'department',
    'position',
  ];

  const templateData = [
    {
      employee_id: 'UNI001',
      name: 'John Doe',
      email: 'john.doe@uniben.edu',
      role: 'staff',
      department: 'Computer Science',
      position: 'IT Officer',
    },
    {
      employee_id: 'UNI002',
      name: 'Jane Smith',
      email: 'jane.smith@uniben.edu',
      role: 'lecturer',
      department: 'Medicine & Surgery',
      position: 'Senior Lecturer',
    },
  ];

  exportToCSV(
    templateData,
    templateHeaders.map((header) => ({ key: header, label: header })),
    'user-import-template'
  );
};

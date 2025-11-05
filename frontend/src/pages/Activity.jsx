import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Snackbar,
  Autocomplete,
  Menu,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Today as TodayIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  AccessTime as AccessTimeIcon,
  Login as LoginIcon,
  Logout as LogoutIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  PictureAsPdf as PdfIcon,
  TableChart as CsvIcon,
  ArrowDropDown as ArrowDropDownIcon,
  Fingerprint as FingerprintIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  attendanceService,
  userService,
  geofenceService,
  locationService,
} from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { downloadAttendancePDF } from '../utils/pdfExport';
import { exportAttendanceToCSV } from '../utils/csvExport';
import WebAuthnDialog from '../components/WebAuthnDialog';
import { webAuthnService } from '../services/webauthn';

const Activity = () => {
  const { user: currentUser, isAdmin, isTeacher } = useAuth();
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [users, setUsers] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [clockLoading, setClockLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportAnchorEl, setExportAnchorEl] = useState(null);

  // WebAuthn states
  const [webAuthnOpen, setWebAuthnOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [isWebAuthnSupported, setIsWebAuthnSupported] = useState(true);

  // Location states
  const [gettingLocation, setGettingLocation] = useState(false);

  // Separate search state from API filters
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    endDate: new Date(),
    department: '',
    userId: '',
  });

  const [searchQuery, setSearchQuery] = useState(''); // Separate search state

  useEffect(() => {
    fetchAttendance();
    fetchTodayAttendance();
    if (isAdmin) {
      fetchUsers();
    }
    checkWebAuthnSupport();
  }, [filters]); // Only depend on API filters, not search

  const checkWebAuthnSupport = () => {
    setIsWebAuthnSupported(webAuthnService.isSupported);
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      let attendanceData;

      if (isAdmin) {
        // Only Admin can see all attendance
        attendanceData = await attendanceService.getAllAttendance(
          filters.startDate.toISOString().split('T')[0],
          filters.endDate.toISOString().split('T')[0],
          filters.department || null
        );
      } else {
        // Staff AND Lecturers can only see their own attendance
        attendanceData = await attendanceService.getMyAttendance(
          filters.startDate.toISOString().split('T')[0],
          filters.endDate.toISOString().split('T')[0]
        );
      }

      setAttendance(attendanceData);
    } catch (err) {
      setError('Failed to fetch attendance data');
      console.error('Error fetching attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const attendanceData = await attendanceService.getMyAttendance(
        today,
        today
      );
      if (attendanceData.length > 0) {
        setTodayAttendance(attendanceData[0]);
      } else {
        setTodayAttendance(null);
      }
    } catch (error) {
      console.error('Error fetching today attendance:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const usersData = await userService.getAll();
      setUsers(usersData);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  // Check if user is within campus geofence
  const checkGeofence = async (latitude, longitude) => {
    try {
      const result = await geofenceService.validateLocation(
        latitude,
        longitude
      );
      return result.isWithinGeofence;
    } catch (error) {
      console.error('Geofence validation error:', error);
      return false;
    }
  };

  // Get current location with error handling
  const getCurrentLocation = async () => {
    try {
      setGettingLocation(true);

      const position = await locationService.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      });

      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      };
    } catch (error) {
      console.error('Location error:', error);
      let errorMessage = 'Failed to get location. ';

      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMessage += 'Please enable location permissions in your browser.';
          break;
        case error.POSITION_UNAVAILABLE:
          errorMessage += 'Location information is unavailable.';
          break;
        case error.TIMEOUT:
          errorMessage += 'Location request timed out. Please try again.';
          break;
        default:
          errorMessage += 'An unknown error occurred.';
          break;
      }

      throw new Error(errorMessage);
    } finally {
      setGettingLocation(false);
    }
  };

  // WebAuthn handlers
  const handleWebAuthnSuccess = async () => {
    try {
      setClockLoading(true);

      // Get location first
      const location = await getCurrentLocation();

      // Check geofence
      const isWithinGeofence = await checkGeofence(
        location.latitude,
        location.longitude
      );

      if (!isWithinGeofence) {
        throw new Error(
          'You must be within the campus area to clock in/out. Please move to the designated campus location.'
        );
      }

      if (pendingAction === 'clock-in') {
        await performClockIn(location);
      } else if (pendingAction === 'clock-out') {
        await performClockOut(location);
      }

      setSuccess(
        `${
          pendingAction === 'clock-in' ? 'Clocked in' : 'Clocked out'
        } successfully with biometric verification!`
      );
    } catch (error) {
      console.error('Clock action failed:', error);
      setError(
        error.message ||
          error.response?.data?.message ||
          `Failed to ${pendingAction}`
      );
    } finally {
      setClockLoading(false);
      setPendingAction(null);
    }
  };

  const performClockIn = async (location) => {
    const response = await attendanceService.clockIn(location);

    // Refresh attendance data
    await fetchTodayAttendance();
    await fetchAttendance();

    return response;
  };

  const performClockOut = async (location) => {
    const response = await attendanceService.clockOut(location);

    // Refresh attendance data
    await fetchTodayAttendance();
    await fetchAttendance();

    return response;
  };

  // Direct clock in/out without WebAuthn (fallback)
  const handleDirectClockAction = async (actionType) => {
    try {
      setClockLoading(true);
      setError('');

      // Get location
      const location = await getCurrentLocation();

      // Check geofence
      const isWithinGeofence = await checkGeofence(
        location.latitude,
        location.longitude
      );

      if (!isWithinGeofence) {
        throw new Error(
          'You must be within the campus area to clock in/out. Please move to the designated campus location.'
        );
      }

      let response;
      if (actionType === 'clock-in') {
        response = await performClockIn(location);
        if (response.attendance && response.attendance.status === 'absent') {
          setSuccess(
            'Clock-in recorded, but marked as absent. Please check working hours.'
          );
        } else {
          setSuccess('Clocked in successfully!');
        }
      } else {
        response = await performClockOut(location);
        setSuccess('Clocked out successfully!');
      }
    } catch (error) {
      console.error(`${actionType} error:`, error);
      handleClockError(error);
    } finally {
      setClockLoading(false);
    }
  };

  const handleClockIn = async () => {
    if (isWebAuthnSupported) {
      setPendingAction('clock-in');
      setWebAuthnOpen(true);
    } else {
      await handleDirectClockAction('clock-in');
    }
  };

  const handleClockOut = async () => {
    if (isWebAuthnSupported) {
      setPendingAction('clock-out');
      setWebAuthnOpen(true);
    } else {
      await handleDirectClockAction('clock-out');
    }
  };

  const handleClockError = (error) => {
    // Handle specific error types
    if (error.message?.includes('campus area')) {
      setError(error.message);
    } else if (
      error.code === error.PERMISSION_DENIED ||
      error.message?.includes('permissions')
    ) {
      setError(
        'Location access denied. Please enable location services in your browser settings.'
      );
    } else if (
      error.code === error.TIMEOUT ||
      error.message?.includes('timed out')
    ) {
      setError('Location request timed out. Please try again.');
    } else if (error.message?.includes('unavailable')) {
      setError(
        'Location services are unavailable. Please check your device settings.'
      );
    } else {
      setError(
        error.response?.data?.message ||
          error.message ||
          'Failed to complete clock action'
      );
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSearchChange = (event, value) => {
    setSearchQuery(value || '');
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  // PDF Export Function
  const handleExportPDF = async () => {
    try {
      setExportLoading(true);

      // Use the current filtered data for export
      downloadAttendancePDF(
        filteredAttendance,
        filters,
        searchQuery,
        stats,
        isAdmin,
        'attendance-report'
      );

      setSuccess('PDF exported successfully!');
    } catch (err) {
      setError('Failed to export PDF');
      console.error('PDF export error:', err);
    } finally {
      setExportLoading(false);
      setExportAnchorEl(null);
    }
  };

  // CSV Export Function
  const handleExportCSV = async () => {
    try {
      setExportLoading(true);

      exportAttendanceToCSV(filteredAttendance, isAdmin);

      setSuccess('CSV exported successfully!');
    } catch (err) {
      setError('Failed to export CSV');
      console.error('CSV export error:', err);
    } finally {
      setExportLoading(false);
      setExportAnchorEl(null);
    }
  };

  // Export Menu Handlers
  const handleExportClick = (event) => {
    setExportAnchorEl(event.currentTarget);
  };

  const handleExportClose = () => {
    setExportAnchorEl(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'early':
      case 'on_time':
        return 'success';
      case 'late':
        return 'warning';
      case 'absent':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'early':
      case 'on_time':
        return <CheckCircleIcon color="success" />;
      case 'late':
        return <WarningIcon color="warning" />;
      case 'absent':
        return <AccessTimeIcon color="error" />;
      default:
        return <AccessTimeIcon />;
    }
  };

  // Filter attendance based on search query (client-side filtering)
  const filteredAttendance = attendance.filter((record) => {
    if (!searchQuery) return true;

    const searchLower = searchQuery.toLowerCase();
    return (
      record.name?.toLowerCase().includes(searchLower) ||
      record.employee_id?.toLowerCase().includes(searchLower) ||
      record.department?.toLowerCase().includes(searchLower)
    );
  });

  const calculateStats = () => {
    const total = filteredAttendance.length;
    const present = filteredAttendance.filter(
      (a) => a.status === 'on_time' || a.status === 'early'
    ).length;
    const late = filteredAttendance.filter((a) => a.status === 'late').length;
    const absent = filteredAttendance.filter(
      (a) => a.status === 'absent'
    ).length;

    return {
      total,
      present,
      late,
      absent,
      presentPercentage: total > 0 ? Math.round((present / total) * 100) : 0,
      latePercentage: total > 0 ? Math.round((late / total) * 100) : 0,
    };
  };

  const stats = calculateStats();

  // Determine which clock button to show
  const showClockIn =
    !isAdmin && (!todayAttendance || !todayAttendance.clock_in);
  const showClockOut =
    !isAdmin &&
    todayAttendance &&
    todayAttendance.clock_in &&
    !todayAttendance.clock_out;

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Attendance Activity
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* WebAuthn Dialog */}
      <WebAuthnDialog
        open={webAuthnOpen}
        onClose={() => setWebAuthnOpen(false)}
        onSuccess={handleWebAuthnSuccess}
        actionType={pendingAction}
      />

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              height: 120,
              backgroundColor: 'background.paper',
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    variant="body2"
                  >
                    Total Records
                  </Typography>
                  <Typography variant="h4" component="div">
                    {stats.total}
                  </Typography>
                </Box>
                <TodayIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              height: 120,
              backgroundColor: 'background.paper',
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    variant="body2"
                  >
                    Present
                  </Typography>
                  <Typography variant="h4" component="div" color="success.main">
                    {stats.present}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {stats.presentPercentage}%
                  </Typography>
                </Box>
                <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              height: 120,
              backgroundColor: 'background.paper',
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    variant="body2"
                  >
                    Late
                  </Typography>
                  <Typography variant="h4" component="div" color="warning.main">
                    {stats.late}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {stats.latePercentage}%
                  </Typography>
                </Box>
                <WarningIcon color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              height: 120,
              backgroundColor: 'background.paper',
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    color="textSecondary"
                    gutterBottom
                    variant="body2"
                  >
                    Absent
                  </Typography>
                  <Typography variant="h4" component="div" color="error.main">
                    {stats.absent}
                  </Typography>
                </Box>
                <AccessTimeIcon color="error" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
        <Typography variant="h6" gutterBottom>
          Filters
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={2}>
            <DatePicker
              label="Start Date"
              value={filters.startDate}
              onChange={(date) => handleFilterChange('startDate', date)}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <DatePicker
              label="End Date"
              value={filters.endDate}
              onChange={(date) => handleFilterChange('endDate', date)}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
          </Grid>

          {isAdmin && (
            <>
              <Grid item xs={12} sm={2}>
                <FormControl fullWidth>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={filters.department}
                    label="Department"
                    onChange={(e) =>
                      handleFilterChange('department', e.target.value)
                    }
                  >
                    <MenuItem value="">All Departments</MenuItem>
                    <MenuItem value="Bio-Medical Engineering">
                      Bio-Medical Engineering
                    </MenuItem>
                    <MenuItem value="Biology/Biotechnology">
                      Biology/Biotechnology
                    </MenuItem>
                    <MenuItem value="Computer Science">
                      Computer Science
                    </MenuItem>
                    <MenuItem value="Dentistry">Dentistry</MenuItem>
                    <MenuItem value="Human Anatomy">Human Anatomy</MenuItem>
                    <MenuItem value="Human Nutrition & Dietetics">
                      Human Nutrition & Dietetics
                    </MenuItem>
                    <MenuItem value="Industrial Chemistry">
                      Industrial Chemistry
                    </MenuItem>
                    <MenuItem value="Industrial Mathematics & Statistics">
                      Industrial Mathematics & Statistics
                    </MenuItem>
                    <MenuItem value="Industrial Physics">
                      Industrial Physics
                    </MenuItem>
                    <MenuItem value="Medical Laboratory Science">
                      Medical Laboratory Science
                    </MenuItem>
                    <MenuItem value="Medicine & Surgery">
                      Medicine & Surgery
                    </MenuItem>
                    <MenuItem value="Microbiology & Parasitology">
                      Microbiology & Parasitology
                    </MenuItem>
                    <MenuItem value="Nursing Science">Nursing Science</MenuItem>
                    <MenuItem value="Optometry">Optometry</MenuItem>
                    <MenuItem value="Pharmaceutical Science">
                      Pharmaceutical Science
                    </MenuItem>
                    <MenuItem value="Physiotherapy">Physiotherapy</MenuItem>
                    <MenuItem value="Public Health">Public Health</MenuItem>
                    <MenuItem value="Radiography & Radiation Science">
                      Radiography & Radiation Science
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* User Search Filter - Only for Admin */}
              <Grid item xs={12} sm={3}>
                <Autocomplete
                  freeSolo
                  options={users.map((user) => ({
                    id: user.id,
                    label: `${user.name} (${user.employee_id}) - ${user.department}`,
                    name: user.name,
                    employee_id: user.employee_id,
                    department: user.department,
                  }))}
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onInputChange={handleSearchChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Search Staff/Lecturer"
                      placeholder="Search by name, ID, or department..."
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <SearchIcon color="action" sx={{ mr: 1 }} />
                        ),
                        endAdornment: searchQuery && (
                          <Button
                            size="small"
                            onClick={clearSearch}
                            sx={{ minWidth: 'auto', p: 0.5 }}
                          >
                            <ClearIcon fontSize="small" />
                          </Button>
                        ),
                      }}
                    />
                  )}
                  renderOption={(props, option) => (
                    <li {...props}>
                      <Box>
                        <Typography variant="body1" fontWeight="bold">
                          {option.name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          ID: {option.employee_id} | {option.department}
                        </Typography>
                      </Box>
                    </li>
                  )}
                />
              </Grid>
            </>
          )}

          {/* For non-admin users, show a disabled search field */}
          {!isAdmin && (
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="Search"
                value="Search available for admin only"
                disabled
                InputProps={{
                  startAdornment: (
                    <SearchIcon color="disabled" sx={{ mr: 1 }} />
                  ),
                }}
              />
            </Grid>
          )}

          <Grid item xs={12} sm={1}>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchAttendance}
              fullWidth
              sx={{ borderRadius: 2 }}
            >
              Refresh
            </Button>
          </Grid>

          {/* Export Dropdown Button */}
          <Grid item xs={12} sm={2}>
            <Button
              variant="contained"
              startIcon={
                exportLoading ? <CircularProgress size={20} /> : <CsvIcon />
              }
              endIcon={<ArrowDropDownIcon />}
              onClick={handleExportClick}
              disabled={exportLoading || filteredAttendance.length === 0}
              fullWidth
              color="primary"
              sx={{ borderRadius: 2 }}
            >
              Export
            </Button>
            <Menu
              anchorEl={exportAnchorEl}
              open={Boolean(exportAnchorEl)}
              onClose={handleExportClose}
            >
              <MenuItem onClick={handleExportCSV} disabled={exportLoading}>
                <CsvIcon sx={{ mr: 1 }} />
                Export as CSV
              </MenuItem>
              <MenuItem onClick={handleExportPDF} disabled={exportLoading}>
                <PdfIcon sx={{ mr: 1 }} />
                Export as PDF
              </MenuItem>
            </Menu>
          </Grid>
        </Grid>

        {/* Search Results Info */}
        {isAdmin && searchQuery && (
          <Box
            sx={{ mt: 2, p: 1, backgroundColor: 'info.light', borderRadius: 1 }}
          >
            <Typography variant="body2" color="info.dark">
              Showing {filteredAttendance.length} of {attendance.length} records
              {searchQuery && ` for "${searchQuery}"`}
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Attendance Table */}
      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Attendance Records ({filteredAttendance.length})
            {searchQuery && (
              <Typography
                variant="body2"
                color="textSecondary"
                component="span"
              >
                {' '}
                for "{searchQuery}"
              </Typography>
            )}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* Show Clock In/Out buttons only for non-admin users */}
            {!isAdmin && (
              <>
                {showClockIn && (
                  <Button
                    variant="contained"
                    startIcon={
                      clockLoading ? (
                        <CircularProgress size={20} />
                      ) : isWebAuthnSupported ? (
                        <FingerprintIcon />
                      ) : (
                        <LoginIcon />
                      )
                    }
                    onClick={handleClockIn}
                    disabled={clockLoading || gettingLocation}
                    color="success"
                    sx={{ borderRadius: 2 }}
                  >
                    {clockLoading ? 'Clocking In...' : 'Clock In'}
                  </Button>
                )}
                {showClockOut && (
                  <Button
                    variant="contained"
                    startIcon={
                      clockLoading ? (
                        <CircularProgress size={20} />
                      ) : isWebAuthnSupported ? (
                        <FingerprintIcon />
                      ) : (
                        <LogoutIcon />
                      )
                    }
                    onClick={handleClockOut}
                    disabled={clockLoading || gettingLocation}
                    color="error"
                    sx={{ borderRadius: 2 }}
                  >
                    {clockLoading ? 'Clocking Out...' : 'Clock Out'}
                  </Button>
                )}
              </>
            )}

            {/* Export Dropdown Button */}
            <Button
              variant="outlined"
              startIcon={
                exportLoading ? <CircularProgress size={20} /> : <CsvIcon />
              }
              endIcon={<ArrowDropDownIcon />}
              onClick={handleExportClick}
              disabled={exportLoading || filteredAttendance.length === 0}
              sx={{ borderRadius: 2 }}
            >
              Export
            </Button>
            <Menu
              anchorEl={exportAnchorEl}
              open={Boolean(exportAnchorEl)}
              onClose={handleExportClose}
            >
              <MenuItem onClick={handleExportCSV} disabled={exportLoading}>
                <CsvIcon sx={{ mr: 1 }} />
                Export as CSV
              </MenuItem>
              <MenuItem onClick={handleExportPDF} disabled={exportLoading}>
                <PdfIcon sx={{ mr: 1 }} />
                Export as PDF
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {isAdmin && <TableCell>Employee</TableCell>}
                <TableCell>Date</TableCell>
                <TableCell>Clock In</TableCell>
                <TableCell>Clock Out</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Late Minutes</TableCell>
                <TableCell>Location</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAttendance.map((record) => (
                <TableRow key={record.id}>
                  {isAdmin && (
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {record.name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          ID: {record.employee_id}
                          {record.department && ` | ${record.department}`}
                        </Typography>
                      </Box>
                    </TableCell>
                  )}
                  <TableCell>
                    {new Date(record.clock_in).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {new Date(record.clock_in).toLocaleTimeString()}
                  </TableCell>
                  <TableCell>
                    {record.clock_out
                      ? new Date(record.clock_out).toLocaleTimeString()
                      : 'Not clocked out'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={getStatusIcon(record.status)}
                      label={record.status.replace('_', ' ')}
                      color={getStatusColor(record.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {record.late_minutes > 0
                      ? `${record.late_minutes} min`
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      <LocationIcon fontSize="small" color="action" />
                      {record.location || 'Manual'}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredAttendance.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <TodayIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="textSecondary" gutterBottom>
              {searchQuery
                ? `No attendance records found for "${searchQuery}"`
                : 'No attendance records found'}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {searchQuery
                ? 'Try adjusting your search or filters'
                : 'Try adjusting your filters or check back later for new records.'}
            </Typography>
            {searchQuery && (
              <Button
                variant="outlined"
                onClick={clearSearch}
                startIcon={<ClearIcon />}
                sx={{ mt: 2, borderRadius: 2 }}
              >
                Clear Search
              </Button>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default Activity;

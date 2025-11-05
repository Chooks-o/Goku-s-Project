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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import {
  Add as AddIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Pending as PendingIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { leaveService, userService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

const LeaveRequests = () => {
  const { user: currentUser, isAdmin, isTeacher } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [formData, setFormData] = useState({
    leave_type: 'vacation',
    start_date: new Date(),
    end_date: new Date(new Date().setDate(new Date().getDate() + 1)),
    reason: '',
  });

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      let requests;

      if (isAdmin) {
        // Only Admin can see all leave requests and approve/reject
        requests = await leaveService.getAllRequests();
      } else {
        // Staff AND Lecturers can only see their own leave requests
        requests = await leaveService.getMyRequests();
      }

      setLeaveRequests(requests);
    } catch (err) {
      setError('Failed to fetch leave requests');
      console.error('Error fetching leave requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      leave_type: 'vacation',
      start_date: new Date(),
      end_date: new Date(new Date().setDate(new Date().getDate() + 1)),
      reason: '',
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await leaveService.create(formData);
      setSuccess('Leave request submitted successfully');
      handleCloseDialog();
      fetchLeaveRequests();
    } catch (err) {
      setError('Failed to submit leave request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusUpdate = async (requestId, status) => {
    try {
      setActionLoading(true);
      await leaveService.updateStatus(requestId, status);
      setSuccess(`Leave request ${status} successfully`);
      fetchLeaveRequests();
    } catch (err) {
      setError('Failed to update leave request status');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckIcon />;
      case 'rejected':
        return <CloseIcon />;
      case 'pending':
        return <PendingIcon />;
      default:
        return <PendingIcon />;
    }
  };

  const getLeaveTypeColor = (type) => {
    switch (type) {
      case 'sick':
        return 'error';
      case 'vacation':
        return 'success';
      case 'personal':
        return 'warning';
      case 'other':
        return 'info';
      default:
        return 'default';
    }
  };

  const calculateStats = () => {
    const total = leaveRequests.length;
    const pending = leaveRequests.filter(
      (req) => req.status === 'pending'
    ).length;
    const approved = leaveRequests.filter(
      (req) => req.status === 'approved'
    ).length;
    const rejected = leaveRequests.filter(
      (req) => req.status === 'rejected'
    ).length;

    return {
      total,
      pending,
      approved,
      rejected,
      pendingPercentage: total > 0 ? Math.round((pending / total) * 100) : 0,
    };
  };

  const stats = calculateStats();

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
        Leave Management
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

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            style={{
              borderRadius: 10,
              height: 120,
              width: 250,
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
                  <Typography color="textSecondary" gutterBottom>
                    Total Requests
                  </Typography>
                  <Typography variant="h4" component="div">
                    {stats.total}
                  </Typography>
                </Box>
                <CalendarIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            style={{
              borderRadius: 10,
              height: 120,
              width: 250,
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
                  <Typography color="textSecondary" gutterBottom>
                    Pending
                  </Typography>
                  <Typography variant="h4" component="div" color="warning.main">
                    {stats.pending}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {stats.pendingPercentage}%
                  </Typography>
                </Box>
                <PendingIcon color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            style={{
              borderRadius: 10,
              height: 120,
              width: 250,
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
                  <Typography color="textSecondary" gutterBottom>
                    Approved
                  </Typography>
                  <Typography variant="h4" component="div" color="success.main">
                    {stats.approved}
                  </Typography>
                </Box>
                <CheckIcon color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            style={{
              borderRadius: 10,
              height: 120,
              width: 250,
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
                  <Typography color="textSecondary" gutterBottom>
                    Rejected
                  </Typography>
                  <Typography variant="h4" component="div" color="error.main">
                    {stats.rejected}
                  </Typography>
                </Box>
                <CloseIcon color="error" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Leave Requests Table */}
      <Paper sx={{ p: 3, borderRadius: 10 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Typography variant="h6">
            Leave Requests ({leaveRequests.length})
          </Typography>

          {!isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenDialog}
            >
              Apply for Leave
            </Button>
          )}
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {isAdmin && <TableCell>Employee</TableCell>}
                <TableCell>Leave Type</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Status</TableCell>
                {isAdmin && <TableCell>Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {leaveRequests.map((request) => (
                <TableRow key={request.id}>
                  {isAdmin && (
                    <TableCell>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <PersonIcon color="action" />
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {request.name}
                          </Typography>
                          {request.department && (
                            <Typography variant="body2" color="textSecondary">
                              {request.department}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                  )}
                  <TableCell>
                    <Chip
                      label={request.leave_type}
                      color={getLeaveTypeColor(request.leave_type)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(request.start_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {new Date(request.end_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {Math.ceil(
                      (new Date(request.end_date) -
                        new Date(request.start_date)) /
                        (1000 * 60 * 60 * 24)
                    ) + 1}{' '}
                    days
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ maxWidth: 200 }}>
                      {request.reason || 'No reason provided'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={getStatusIcon(request.status)}
                      label={request.status}
                      color={getStatusColor(request.status)}
                      size="small"
                    />
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      {request.status === 'pending' && (
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            startIcon={<CheckIcon />}
                            onClick={() =>
                              handleStatusUpdate(request.id, 'approved')
                            }
                            disabled={actionLoading}
                          >
                            Approve
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<CloseIcon />}
                            onClick={() =>
                              handleStatusUpdate(request.id, 'rejected')
                            }
                            disabled={actionLoading}
                          >
                            Reject
                          </Button>
                        </Box>
                      )}
                      {request.status !== 'pending' && (
                        <Typography variant="body2" color="textSecondary">
                          Resolved
                        </Typography>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {leaveRequests.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CalendarIcon
              sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }}
            />
            <Typography variant="h6" color="textSecondary" gutterBottom>
              No leave requests found
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {isAdmin || isTeacher
                ? 'No leave requests have been submitted yet.'
                : "You haven't submitted any leave requests yet."}
            </Typography>
            {!isAdmin && !isTeacher && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleOpenDialog}
                sx={{ mt: 2 }}
              >
                Apply for Your First Leave
              </Button>
            )}
          </Box>
        )}
      </Paper>

      {/* Apply for Leave Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Apply for Leave</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>Leave Type</InputLabel>
                  <Select
                    name="leave_type"
                    value={formData.leave_type}
                    onChange={handleInputChange}
                    label="Leave Type"
                    required
                  >
                    <MenuItem value="sick">Sick Leave</MenuItem>
                    <MenuItem value="vacation">Vacation</MenuItem>
                    <MenuItem value="personal">Personal Leave</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Start Date"
                  value={formData.start_date}
                  onChange={(date) => handleDateChange('start_date', date)}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth margin="normal" required />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="End Date"
                  value={formData.end_date}
                  onChange={(date) => handleDateChange('end_date', date)}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth margin="normal" required />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reason"
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  multiline
                  rows={3}
                  margin="normal"
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={actionLoading}>
              {actionLoading ? (
                <CircularProgress size={24} />
              ) : (
                'Submit Request'
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default LeaveRequests;

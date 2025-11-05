import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Grid,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  AccessTime as AccessTimeIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { attendanceService } from '../services/api';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [clocking, setClocking] = useState(false);

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  const fetchTodayAttendance = async () => {
    try {
      const attendance = await attendanceService.getTodayAttendance();
      setTodayAttendance(attendance);
    } catch (err) {
      console.error('Error fetching attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    try {
      setClocking(true);
      await attendanceService.clockIn({
        location: 'Manual clock-in',
        geofence_zone_id: 1,
      });
      await fetchTodayAttendance(); // Refresh data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clock in');
    } finally {
      setClocking(false);
    }
  };

  const handleClockOut = async () => {
    try {
      setClocking(true);
      await attendanceService.clockOut();
      await fetchTodayAttendance(); // Refresh data
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clock out');
    } finally {
      setClocking(false);
    }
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
        return <ScheduleIcon color="warning" />;
      case 'absent':
        return <AccessTimeIcon color="error" />;
      default:
        return <AccessTimeIcon />;
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="200px"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Welcome, {user?.name}!
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Today's Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Today's Status
              </Typography>
              {todayAttendance ? (
                <Box sx={{ textAlign: 'center', py: 2 }}>
                  <Box sx={{ mb: 2 }}>
                    {getStatusIcon(todayAttendance.status)}
                  </Box>
                  <Typography
                    variant="h5"
                    gutterBottom
                    color={getStatusColor(todayAttendance.status)}
                  >
                    {todayAttendance.status.replace('_', ' ').toUpperCase()}
                  </Typography>
                  <Typography color="textSecondary">
                    Clocked in:{' '}
                    {new Date(todayAttendance.clock_in).toLocaleTimeString()}
                  </Typography>
                  {todayAttendance.clock_out && (
                    <Typography color="textSecondary">
                      Clocked out:{' '}
                      {new Date(todayAttendance.clock_out).toLocaleTimeString()}
                    </Typography>
                  )}
                  {todayAttendance.late_minutes > 0 && (
                    <Chip
                      label={`${todayAttendance.late_minutes} minutes late`}
                      color="warning"
                      sx={{ mt: 1 }}
                    />
                  )}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <AccessTimeIcon
                    sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }}
                  />
                  <Typography color="textSecondary" gutterBottom>
                    Not clocked in today
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box
                sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}
              >
                {!todayAttendance ? (
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleClockIn}
                    disabled={clocking}
                    startIcon={<CheckCircleIcon />}
                  >
                    {clocking ? 'Clocking In...' : 'Clock In'}
                  </Button>
                ) : !todayAttendance.clock_out ? (
                  <Button
                    variant="contained"
                    color="secondary"
                    size="large"
                    onClick={handleClockOut}
                    disabled={clocking}
                    startIcon={<ScheduleIcon />}
                  >
                    {clocking ? 'Clocking Out...' : 'Clock Out'}
                  </Button>
                ) : (
                  <Typography color="textSecondary" align="center">
                    Completed for today
                  </Typography>
                )}

                <Button
                  variant="outlined"
                  onClick={() => (window.location.href = '/activity')}
                >
                  View My Attendance
                </Button>

                <Button
                  variant="outlined"
                  onClick={() => (window.location.href = '/leave-requests')}
                >
                  Apply for Leave
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Stats */}
      <Paper
        sx={{ p: 3, mt: 3, backgroundColor: 'primary.light', color: 'white' }}
      >
        <Typography variant="h6" gutterBottom>
          Your Quick Stats
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={4}>
            <Box textAlign="center">
              <Typography variant="h4">95%</Typography>
              <Typography variant="body2">Attendance Rate</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Box textAlign="center">
              <Typography variant="h4">2</Typography>
              <Typography variant="body2">Late This Month</Typography>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Box textAlign="center">
              <Typography variant="h4">1</Typography>
              <Typography variant="body2">Leave Days Left</Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default EmployeeDashboard;

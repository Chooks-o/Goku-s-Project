import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  AccessTime as AccessTimeIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { attendanceService } from '../services/api';

const UserDashboard = () => {
  const { user } = useAuth();
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);

      // Fetch today's attendance for this user
      const today = new Date().toISOString().split('T')[0];
      const userAttendance = await attendanceService.getMyAttendance(
        today,
        today
      );

      if (userAttendance.length > 0) {
        setTodayAttendance(userAttendance[0]);
      }

      // Fetch recent activity (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recent = await attendanceService.getMyAttendance(
        sevenDaysAgo.toISOString().split('T')[0],
        today
      );

      setRecentActivity(recent.slice(0, 5));
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('User dashboard error:', err);
    } finally {
      setLoading(false);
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
        return <WarningIcon color="warning" />;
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
        My Dashboard
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Welcome Section */}
      <Card
        sx={{
          mb: 3,
          backgroundColor: 'primary.main',
          color: 'white',
          borderRadius: 5,
        }}
      >
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Welcome back, {user.name}!
          </Typography>
          <Typography variant="body2">
            Here's your attendance summary and recent activity.
          </Typography>
        </CardContent>
      </Card>

      {/* Today's Status */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card style={{ borderRadius: 20, width: 350, height: 180 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Today's Status
              </Typography>
              {todayAttendance ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box>{getStatusIcon(todayAttendance.status)}</Box>
                  <Box>
                    <Typography variant="h6" textTransform="capitalize">
                      {todayAttendance.status.replace('_', ' ')}
                    </Typography>
                    {todayAttendance.clock_in && (
                      <Typography variant="body2" color="textSecondary">
                        Clocked in at{' '}
                        {new Date(
                          todayAttendance.clock_in
                        ).toLocaleTimeString()}
                      </Typography>
                    )}
                  </Box>
                  <Chip
                    label={todayAttendance.status.replace('_', ' ')}
                    color={getStatusColor(todayAttendance.status)}
                    sx={{ ml: 'auto' }}
                  />
                </Box>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <AccessTimeIcon color="disabled" />
                  <Typography>No attendance recorded for today</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card style={{ borderRadius: 20, width: 350, height: 180 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Stats
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>This Week:</Typography>
                  <Typography fontWeight="bold">
                    {recentActivity.filter((a) => a.status !== 'absent').length}
                    /5 days
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>On Time Days:</Typography>
                  <Typography fontWeight="bold" color="success.main">
                    {
                      recentActivity.filter(
                        (a) => a.status === 'on_time' || a.status === 'early'
                      ).length
                    }
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography>Late Days:</Typography>
                  <Typography fontWeight="bold" color="warning.main">
                    {recentActivity.filter((a) => a.status === 'late').length}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activity */}
      <Card style={{ borderRadius: 20 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Activity (Last 7 Days)
          </Typography>
          {recentActivity.length > 0 ? (
            <List>
              {recentActivity.map((activity, index) => (
                <ListItem
                  key={index}
                  divider={index < recentActivity.length - 1}
                >
                  <ListItemIcon>{getStatusIcon(activity.status)}</ListItemIcon>
                  <ListItemText
                    primary={new Date(activity.date).toLocaleDateString()}
                    secondary={
                      activity.clock_in
                        ? `Clocked in at ${new Date(
                            activity.clock_in
                          ).toLocaleTimeString()}`
                        : 'No clock-in recorded'
                    }
                  />
                  <Chip
                    label={activity.status.replace('_', ' ')}
                    color={getStatusColor(activity.status)}
                    size="small"
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography color="textSecondary" align="center" sx={{ py: 3 }}>
              No recent activity found
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default UserDashboard;

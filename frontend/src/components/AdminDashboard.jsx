import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  People as PeopleIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  AccessTime as AccessTimeIcon,
  Add as AddIcon,
  List as ListIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { userService, attendanceService } from '../services/api';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    presentToday: 0,
    lateToday: 0,
    absentToday: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch users
      const users = await userService.getAll();

      // Fetch today's attendance
      const today = new Date().toISOString().split('T')[0];
      const attendance = await attendanceService.getAllAttendance(today, today);

      // Calculate stats
      const presentToday = attendance.filter(
        (a) => a.status === 'on_time' || a.status === 'early'
      ).length;
      const lateToday = attendance.filter((a) => a.status === 'late').length;
      const absentToday = users.length - (presentToday + lateToday);

      setStats({
        totalUsers: users.length,
        presentToday,
        lateToday,
        absentToday,
      });

      // Get recent activity (last 5 records)
      setRecentActivity(attendance.slice(0, 5));
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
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
        Admin Dashboard
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card style={{ borderRadius: 20 }}>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 80,
                  width: 250,
                }}
              >
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Staff
                  </Typography>
                  <Typography variant="h4" component="div">
                    {stats.totalUsers}
                  </Typography>
                </Box>
                <PeopleIcon color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card style={{ borderRadius: 20 }}>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 80,
                  width: 250,
                }}
              >
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Present Today
                  </Typography>
                  <Typography variant="h4" component="div" color="success.main">
                    {stats.presentToday}
                  </Typography>
                </Box>
                <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card style={{ borderRadius: 20 }}>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 80,
                  width: 250,
                }}
              >
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Late Today
                  </Typography>
                  <Typography variant="h4" component="div" color="warning.main">
                    {stats.lateToday}
                  </Typography>
                </Box>
                <WarningIcon color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card style={{ borderRadius: 20 }}>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: 80,
                  width: 250,
                }}
              >
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Absent Today
                  </Typography>
                  <Typography variant="h4" component="div" color="error.main">
                    {stats.absentToday}
                  </Typography>
                </Box>
                <AccessTimeIcon color="error" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Paper
        sx={{
          backgroundColor: 'white',
          borderRadius: 10,
          padding: 5,
          boxShadow: 3,
        }}
      >
        <Typography variant="h6" gutterBottom>
          Quick Actions
        </Typography>
        <Box
          sx={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 5 }}
        >
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/users')}
            sx={{
              backgroundColor: 'white',
              color: 'primary.main',
              '&:hover': { backgroundColor: 'grey.100' },
              borderRadius: 5,
              height: 100,
              width: 200,
              boxShadow: 3,
            }}
          >
            Add User
          </Button>
          <Button
            variant="contained"
            startIcon={<ListIcon />}
            onClick={() => navigate('/activity')}
            sx={{
              backgroundColor: 'white',
              color: 'primary.main',
              '&:hover': { backgroundColor: 'grey.100' },
              borderRadius: 5,
              height: 100,
              width: 200,
              boxShadow: 3,
            }}
          >
            View Attendance
          </Button>
          <Button
            variant="contained"
            startIcon={<ScheduleIcon />}
            onClick={() => navigate('/leave-requests')}
            sx={{
              backgroundColor: 'white',
              color: 'primary.main',
              '&:hover': { backgroundColor: 'grey.100' },
              borderRadius: 5,
              height: 100,
              width: 200,
              boxShadow: 3,
            }}
          >
            Manage Leave
          </Button>
        </Box>

        {/* Recent Activity */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card style={{ borderRadius: 20, boxShadow: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Activity
                </Typography>
                {recentActivity.length > 0 ? (
                  <List>
                    {recentActivity.map((activity, index) => (
                      <ListItem
                        key={index}
                        divider={index < recentActivity.length - 1}
                      >
                        <ListItemIcon>
                          {getStatusIcon(activity.status)}
                        </ListItemIcon>
                        <ListItemText
                          primary={activity.name}
                          secondary={`Clocked in at ${new Date(
                            activity.clock_in
                          ).toLocaleTimeString()} - ${activity.status.replace(
                            '_',
                            ' '
                          )}`}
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
                  <Typography
                    color="textSecondary"
                    align="center"
                    sx={{ py: 3 }}
                  >
                    No activity recorded today
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card
              style={{
                borderRadius: 20,
                height: 200,
                width: 300,
                boxShadow: 3,
              }}
            >
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Stats
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box
                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <Typography>Attendance Rate:</Typography>
                    <Typography fontWeight="bold">
                      {stats.totalUsers > 0
                        ? Math.round(
                            ((stats.presentToday + stats.lateToday) /
                              stats.totalUsers) *
                              100
                          )
                        : 0}
                      %
                    </Typography>
                  </Box>
                  <Box
                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <Typography>On Time Rate:</Typography>
                    <Typography fontWeight="bold" color="success.main">
                      {stats.totalUsers > 0
                        ? Math.round(
                            (stats.presentToday / stats.totalUsers) * 100
                          )
                        : 0}
                      %
                    </Typography>
                  </Box>
                  <Box
                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <Typography>Late Rate:</Typography>
                    <Typography fontWeight="bold" color="warning.main">
                      {stats.totalUsers > 0
                        ? Math.round((stats.lateToday / stats.totalUsers) * 100)
                        : 0}
                      %
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default AdminDashboard;

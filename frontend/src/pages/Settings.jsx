import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  Divider,
} from '@mui/material';
import {
  Save as SaveIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import GeofenceHQ from './GeofenceHQ';
import GeofenceZones from './GeofenceZones';

const Settings = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [settings, setSettings] = useState({
    // System Settings
    companyName: 'Your School Name',
    companyAddress: 'Your School Address',

    // Attendance Settings
    startTime: '08:00',
    lateThreshold: '15',
    workHours: '8',

    // Notification Settings
    emailNotifications: true,
    pushNotifications: false,
    lateArrivalAlerts: true,

    // Security Settings
    sessionTimeout: '60',
    passwordExpiry: '90',
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccess('Settings saved successfully');
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        System Settings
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

      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Company Settings */}
          <Grid item xs={12}>
            <Card
              style={{
                borderRadius: 10,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <SecurityIcon color="primary" />
                  Company Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Company Name"
                      name="companyName"
                      value={settings.companyName}
                      onChange={handleInputChange}
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Company Address"
                      name="companyAddress"
                      value={settings.companyAddress}
                      onChange={handleInputChange}
                      multiline
                      rows={2}
                      margin="normal"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Attendance Settings */}
          <Grid item xs={12} md={6}>
            <Card
              style={{
                borderRadius: 10,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <ScheduleIcon color="primary" />
                  Attendance Settings
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Start Time"
                      name="startTime"
                      type="time"
                      value={settings.startTime}
                      onChange={handleInputChange}
                      margin="normal"
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Late Threshold (minutes)"
                      name="lateThreshold"
                      type="number"
                      value={settings.lateThreshold}
                      onChange={handleInputChange}
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Work Hours (per day)"
                      name="workHours"
                      type="number"
                      value={settings.workHours}
                      onChange={handleInputChange}
                      margin="normal"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Notification Settings */}
          <Grid item xs={12} md={6}>
            <Card
              style={{
                borderRadius: 10,
                height: 120,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <NotificationsIcon color="primary" />
                  Notification Settings
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="emailNotifications"
                        checked={settings.emailNotifications}
                        onChange={handleInputChange}
                      />
                    }
                    label="Email Notifications"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        name="pushNotifications"
                        checked={settings.pushNotifications}
                        onChange={handleInputChange}
                      />
                    }
                    label="Push Notifications"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        name="lateArrivalAlerts"
                        checked={settings.lateArrivalAlerts}
                        onChange={handleInputChange}
                      />
                    }
                    label="Late Arrival Alerts"
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Security Settings */}

          <Grid item xs={12}>
            <Card
              style={{
                borderRadius: 10,
              }}
            >
              <CardContent>
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <SecurityIcon color="primary" />
                  Security Settings
                </Typography>
                <Typography style={{ color: 'grey' }}>Coming Soon!!</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Session Timeout (minutes)"
                      name="sessionTimeout"
                      type="number"
                      value={settings.sessionTimeout}
                      onChange={handleInputChange}
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Password Expiry (days)"
                      name="passwordExpiry"
                      type="number"
                      value={settings.passwordExpiry}
                      onChange={handleInputChange}
                      margin="normal"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        <GeofenceHQ />
        <GeofenceZones />
        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save All Settings'}
          </Button>

          <Button variant="outlined" onClick={() => window.location.reload()}>
            Reset to Default
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default Settings;

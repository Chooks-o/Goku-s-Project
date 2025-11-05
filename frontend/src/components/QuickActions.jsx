import React, { useState, useEffect } from 'react';
import {
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Snackbar,
  Alert,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  StepContent,
} from '@mui/material';
import {
  Login as LoginIcon,
  Logout as LogoutIcon,
  Assignment as AssignmentIcon,
  Notifications as NotificationsIcon,
  Fingerprint as FingerprintIcon,
  CheckCircle as CheckCircleIcon,
  LocationOn as LocationIcon,
  GpsFixed as GpsFixedIcon,
} from '@mui/icons-material';
import {
  attendanceService,
  geofenceService,
  locationService,
} from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { webAuthnService } from '../services/webauthn';

const QuickActions = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState('success');
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);

  // WebAuthn states
  const [webAuthnOpen, setWebAuthnOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authStep, setAuthStep] = useState(0);
  const [authError, setAuthError] = useState('');

  // Location states
  const [gettingLocation, setGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  const fetchTodayAttendance = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const attendance = await attendanceService.getMyAttendance(today, today);
      if (attendance.length > 0) {
        setTodayAttendance(attendance[0]);
      }
    } catch (error) {
      console.error('Error fetching today attendance:', error);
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
      setLocationError('');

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

      setLocationError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setGettingLocation(false);
    }
  };

  // WebAuthn Authentication Handler
  const handleWebAuthnAuthentication = async () => {
    try {
      setAuthLoading(true);
      setAuthError('');
      setAuthStep(1);

      // Get location first
      setAuthStep(1);
      const location = await getCurrentLocation();

      // Check geofence
      setAuthStep(2);
      const isWithinGeofence = await checkGeofence(
        location.latitude,
        location.longitude
      );

      if (!isWithinGeofence) {
        throw new Error(
          'You must be within the campus area to clock in/out. Please move to the designated campus location.'
        );
      }

      // Biometric authentication
      setAuthStep(3);
      await webAuthnService.authenticate();

      setAuthStep(4);
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Execute the pending action after successful authentication
      if (pendingAction === 'clock-in') {
        await performClockIn(location);
      } else if (pendingAction === 'clock-out') {
        await performClockOut(location);
      }

      setMessage(
        `${
          pendingAction === 'clock-in' ? 'Clocked in' : 'Clocked out'
        } successfully with biometric verification!`
      );
      setSeverity('success');
      setShowSnackbar(true);

      setWebAuthnOpen(false);
      setPendingAction(null);
      setAuthStep(0);
    } catch (error) {
      console.error('Authentication process failed:', error);
      setAuthError(error.message || 'Authentication failed. Please try again.');
      setAuthStep(0);
    } finally {
      setAuthLoading(false);
    }
  };

  const performClockIn = async (location) => {
    const response = await attendanceService.clockIn(location);
    await fetchTodayAttendance();
    return response;
  };

  const performClockOut = async (location) => {
    const response = await attendanceService.clockOut(location);
    await fetchTodayAttendance();
    return response;
  };

  // Direct clock in/out without WebAuthn (fallback)
  const handleDirectClockAction = async (actionType) => {
    try {
      setOpen(false);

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
        if (response.attendance.status === 'absent') {
          setMessage(
            'Clock-in recorded, but marked as absent. Please check working hours.'
          );
          setSeverity('warning');
        } else {
          setMessage(response.message || 'Clocked in successfully!');
          setSeverity('success');
        }
      } else {
        response = await performClockOut(location);
        setMessage(response.message || 'Clocked out successfully!');
        setSeverity('success');
      }

      setShowSnackbar(true);
    } catch (error) {
      handleClockError(error, actionType);
    }
  };

  const handleClockIn = async () => {
    if (webAuthnService.isSupported) {
      setPendingAction('clock-in');
      setWebAuthnOpen(true);
    } else {
      await handleDirectClockAction('clock-in');
    }
  };

  const handleClockOut = async () => {
    if (webAuthnService.isSupported) {
      setPendingAction('clock-out');
      setWebAuthnOpen(true);
    } else {
      await handleDirectClockAction('clock-out');
    }
  };

  const handleClockError = (error, action) => {
    console.error(`${action} error:`, error);

    // Handle specific error types
    if (error.message?.includes('campus area')) {
      setMessage(error.message);
    } else if (
      error.code === error.PERMISSION_DENIED ||
      error.message?.includes('permissions')
    ) {
      setMessage(
        'Location access denied. Please enable location services in your browser settings.'
      );
    } else if (
      error.code === error.TIMEOUT ||
      error.message?.includes('timed out')
    ) {
      setMessage('Location request timed out. Please try again.');
    } else if (error.message?.includes('unavailable')) {
      setMessage(
        'Location services are unavailable. Please check your device settings.'
      );
    } else {
      setMessage(
        error.response?.data?.message || error.message || `Failed to ${action}`
      );
    }

    setSeverity('error');
    setShowSnackbar(true);
  };

  const handleCloseWebAuthn = () => {
    if (!authLoading) {
      setWebAuthnOpen(false);
      setPendingAction(null);
      setAuthStep(0);
      setAuthError('');
      setLocationError('');
    }
  };

  // Clock actions for staff AND lecturers
  const clockActions = [
    {
      icon: webAuthnService.isSupported ? <FingerprintIcon /> : <LoginIcon />,
      name: 'Clock In',
      onClick: handleClockIn,
      show: !todayAttendance || !todayAttendance.clock_in,
    },
    {
      icon: webAuthnService.isSupported ? <FingerprintIcon /> : <LogoutIcon />,
      name: 'Clock Out',
      onClick: handleClockOut,
      show:
        todayAttendance &&
        todayAttendance.clock_in &&
        !todayAttendance.clock_out,
    },
  ];

  // Navigation actions for staff AND lecturers
  const userActions = [
    {
      icon: <AssignmentIcon />,
      name: 'Apply Leave',
      onClick: () => navigate('/leave-requests'),
    },
    {
      icon: <NotificationsIcon />,
      name: 'Notifications',
      onClick: () => navigate('/notifications'),
    },
  ];

  // Combine actions based on user role
  let actions = [];

  if (isAdmin) {
    // Admin users - you can keep admin actions here if needed
    // For now, let's not show QuickActions for admin, or show minimal actions
    return null;
  } else {
    // Staff AND Lecturers: Show clock actions + user navigation actions
    const visibleClockActions = clockActions.filter((action) => action.show);
    actions = [...visibleClockActions, ...userActions];
  }

  // Don't show SpeedDial if no actions available
  if (actions.length === 0) {
    return null;
  }

  const authSteps = [
    {
      label: 'Getting Location',
      description: 'Checking your current location...',
      icon: LocationIcon,
    },
    {
      label: 'Verifying Campus Area',
      description: 'Ensuring you are within the campus boundaries...',
      icon: GpsFixedIcon,
    },
    {
      label: 'Biometric Authentication',
      description: 'Please verify your identity using biometrics.',
      icon: FingerprintIcon,
    },
    {
      label: 'Processing',
      description: 'Completing your clock action...',
      icon: CheckCircleIcon,
    },
    {
      label: 'Success',
      description: 'Action completed successfully!',
      icon: CheckCircleIcon,
    },
  ];

  return (
    <Box>
      <SpeedDial
        ariaLabel="Quick Actions"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          '& .MuiFab-primary': {
            backgroundColor: '#1976d2',
            '&:hover': {
              backgroundColor: '#1565c0',
            },
          },
        }}
        icon={<SpeedDialIcon />}
        onClose={() => setOpen(false)}
        onOpen={() => setOpen(true)}
        open={open}
        direction="up"
      >
        {actions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={action.onClick}
            FabProps={{
              sx: {
                backgroundColor: 'white',
                color: '#1976d2',
                '&:hover': {
                  backgroundColor: '#f5f5f5',
                },
              },
            }}
          />
        ))}
      </SpeedDial>

      {/* WebAuthn Authentication Dialog */}
      <Dialog
        open={webAuthnOpen}
        onClose={handleCloseWebAuthn}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <FingerprintIcon color="primary" />
            <Typography variant="h6">
              Secure Clock {pendingAction === 'clock-in' ? 'In' : 'Out'}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent>
          <Typography variant="body1" gutterBottom>
            To {pendingAction === 'clock-in' ? 'clock in' : 'clock out'}, please
            complete the following security steps:
          </Typography>

          {(authError || locationError) && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              onClose={() => {
                setAuthError('');
                setLocationError('');
              }}
            >
              {authError || locationError}
            </Alert>
          )}

          <Stepper activeStep={authStep} orientation="vertical" sx={{ mt: 2 }}>
            {authSteps.map((stepItem, index) => (
              <Step key={stepItem.label}>
                <StepLabel
                  StepIconComponent={
                    index < authStep
                      ? CheckCircleIcon
                      : index === authStep && authLoading
                      ? () => <CircularProgress size={24} />
                      : stepItem.icon
                  }
                >
                  {stepItem.label}
                </StepLabel>
                <StepContent>
                  <Typography variant="body2" color="textSecondary">
                    {stepItem.description}
                  </Typography>
                </StepContent>
              </Step>
            ))}
          </Stepper>

          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="body2" color="textSecondary">
              <strong>Security Requirements:</strong>
            </Typography>
            <Typography variant="body2" color="textSecondary">
              • Must be within campus boundaries
            </Typography>
            <Typography variant="body2" color="textSecondary">
              • Biometric verification required
            </Typography>
            <Typography variant="body2" color="textSecondary">
              • Location services enabled
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={handleCloseWebAuthn}
            disabled={authLoading}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleWebAuthnAuthentication}
            disabled={authLoading || authStep > 0}
            variant="contained"
            startIcon={
              authLoading ? <CircularProgress size={20} /> : <FingerprintIcon />
            }
          >
            {authLoading
              ? 'Processing...'
              : `Start Secure ${
                  pendingAction === 'clock-in' ? 'Clock In' : 'Clock Out'
                }`}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={showSnackbar}
        autoHideDuration={6000}
        onClose={() => setShowSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          onClose={() => setShowSnackbar(false)}
          severity={severity}
          sx={{ width: '100%' }}
        >
          {message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default QuickActions;

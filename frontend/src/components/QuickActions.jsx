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
  Card,
  CardContent,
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
  Security as SecurityIcon,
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
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState('success');
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);

  // WebAuthn states
  const [webAuthnOpen, setWebAuthnOpen] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authStep, setAuthStep] = useState(0);
  const [authError, setAuthError] = useState('');
  const [hasBiometric, setHasBiometric] = useState(false);
  const [biometricInfo, setBiometricInfo] = useState(null);

  // Location states
  const [gettingLocation, setGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    fetchTodayAttendance();
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    try {
      console.log('🔄 Starting biometric support check...');

      // Set loading state
      setBiometricInfo({
        platformAuthenticator: false,
        supported: false,
        secureContext: window.isSecureContext,
        methods: ['Checking...'],
      });

      const info = await webAuthnService.getAuthMethodInfo();
      console.log('✅ Biometric info received:', info);

      setBiometricInfo(info);
    } catch (error) {
      console.error('❌ Error in checkBiometricSupport:', error);
      setBiometricInfo({
        platformAuthenticator: false,
        supported: false,
        secureContext: window.isSecureContext,
        methods: ['Check failed: ' + error.message],
      });
    }
  };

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

  // Register biometric credential
  const handleRegisterBiometric = async () => {
    try {
      setAuthLoading(true);
      setAuthError('');

      console.log('🔄 Starting biometric registration...');

      // Call register immediately after user interaction
      const result = await webAuthnService.register(
        user.id,
        user.email,
        user.name || user.email
      );

      console.log('✅ Registration successful:', result);

      setMessage('Biometric authentication setup successfully!');
      setSeverity('success');
      setShowSnackbar(true);
      setHasBiometric(true);
      setRegistrationOpen(false);
    } catch (error) {
      console.error('❌ Registration failed:', error);

      let userFriendlyError = error.message;

      if (error.name === 'NotAllowedError') {
        userFriendlyError =
          'Biometric prompt was cancelled, timed out, or blocked. Please ensure you complete the prompt within 2 minutes and allow popups for this site.';
      } else if (error.name === 'InvalidStateError') {
        userFriendlyError =
          'This device is already registered for biometric authentication.';
      } else if (error.name === 'NotSupportedError') {
        userFriendlyError =
          'Your browser or device does not support biometric authentication.';
      }

      setAuthError(userFriendlyError);
      setMessage(`Biometric setup failed: ${userFriendlyError}`);
      setSeverity('error');
      setShowSnackbar(true);
    } finally {
      setAuthLoading(false);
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
      const authResult = await webAuthnService.authenticate();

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
        } successfully with ${authResult.method || 'biometric'} verification!`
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
    if (webAuthnService.isSupported && hasBiometric) {
      setPendingAction('clock-in');
      setWebAuthnOpen(true);
    } else if (webAuthnService.isSupported && !hasBiometric) {
      // Prompt to setup biometric first
      setPendingAction('clock-in');
      setRegistrationOpen(true);
    } else {
      await handleDirectClockAction('clock-in');
    }
  };

  const handleClockOut = async () => {
    if (webAuthnService.isSupported && hasBiometric) {
      setPendingAction('clock-out');
      setWebAuthnOpen(true);
    } else if (webAuthnService.isSupported && !hasBiometric) {
      // Prompt to setup biometric first
      setPendingAction('clock-out');
      setRegistrationOpen(true);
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

  const handleCloseRegistration = () => {
    if (!authLoading) {
      setRegistrationOpen(false);
      setPendingAction(null);
      setAuthError('');
    }
  };

  // Clock actions for staff AND lecturers
  const clockActions = [
    {
      icon:
        webAuthnService.isSupported && hasBiometric ? (
          <FingerprintIcon />
        ) : (
          <LoginIcon />
        ),
      name:
        webAuthnService.isSupported && hasBiometric
          ? 'Clock In (Biometric)'
          : 'Clock In',
      onClick: handleClockIn,
      show: !todayAttendance || !todayAttendance.clock_in,
    },
    {
      icon:
        webAuthnService.isSupported && hasBiometric ? (
          <FingerprintIcon />
        ) : (
          <LogoutIcon />
        ),
      name:
        webAuthnService.isSupported && hasBiometric
          ? 'Clock Out (Biometric)'
          : 'Clock Out',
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

  // Add biometric setup action if supported but not setup
  if (webAuthnService.isSupported && !hasBiometric) {
    userActions.unshift({
      icon: <SecurityIcon />,
      name: 'Setup Biometric',
      onClick: () => setRegistrationOpen(true),
    });
  }

  // Combine actions based on user role
  let actions = [];

  if (isAdmin) {
    return null;
  } else {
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

      {/* Biometric Registration Dialog */}
      <Dialog
        open={registrationOpen}
        onClose={handleCloseRegistration}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <SecurityIcon color="primary" />
            <Typography variant="h6">Setup Biometric Authentication</Typography>
          </Box>
        </DialogTitle>

        <DialogContent>
          
          <Typography variant="body1" gutterBottom>
            Setup biometric authentication for faster, more secure clock in/out.
          </Typography>

          {biometricInfo && (
            <Card variant="outlined" sx={{ mb: 2, mt: 1 }}>
              <CardContent>
                <Typography variant="subtitle2" gutterBottom>
                  Device Capabilities:
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  • Platform Authenticator:{' '}
                  {biometricInfo.platformAuthenticator
                    ? 'Available'
                    : 'Not Available'}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  • Secure Context: {biometricInfo.secureContext ? 'Yes' : 'No'}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  • Supported Methods: {biometricInfo.methods.join(', ')}
                </Typography>
              </CardContent>
            </Card>
          )}

          

          <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="body2" color="textSecondary">
              <strong>What to expect:</strong>
            </Typography>
            <Typography variant="body2" color="textSecondary">
              • Your device will prompt for biometric verification
            </Typography>
            <Typography variant="body2" color="textSecondary">
              • This only needs to be done once per device
            </Typography>
            <Typography variant="body2" color="textSecondary">
              • No biometric data is stored on our servers
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={handleCloseRegistration}
            disabled={authLoading}
            variant="outlined"
          >
            Maybe Later
          </Button>
          <Button
            onClick={handleRegisterBiometric}
            disabled={authLoading || !biometricInfo?.platformAuthenticator}
            variant="contained"
            startIcon={
              authLoading ? <CircularProgress size={20} /> : <FingerprintIcon />
            }
          >
            {authLoading ? 'Setting Up...' : 'Setup Biometric'}
          </Button>
        </DialogActions>
      </Dialog>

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
       
      </Snackbar>
    </Box>
  );
};

export default QuickActions;

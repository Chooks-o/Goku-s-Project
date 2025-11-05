import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
} from '@mui/material';
import {
  Fingerprint as FingerprintIcon,
  CheckCircle as CheckCircleIcon,
  LocationOn as LocationIcon,
  GpsFixed as GpsFixedIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { webAuthnService } from '../services/webauthn';
import { geofenceService, locationService } from '../services/api';

const WebAuthnDialog = ({
  open,
  onClose,
  onSuccess,
  actionType = 'clock-in',
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(0);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    setIsSupported(webAuthnService.isSupported);
  }, []);

  // Get current location with error handling
  const getCurrentLocation = async () => {
    try {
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

  const handleAuthenticate = async () => {
    try {
      setLoading(true);
      setError('');

      // Step 1: Get Location
      setStep(1);
      const location = await getCurrentLocation();

      // Step 2: Check Geofence
      setStep(2);
      const isWithinGeofence = await checkGeofence(
        location.latitude,
        location.longitude
      );

      if (!isWithinGeofence) {
        throw new Error(
          'You must be within the campus area to clock in/out. Please move to the designated campus location.'
        );
      }

      // Step 3: Biometric Authentication
      setStep(3);
      await webAuthnService.authenticate();

      // Step 4: Success
      setStep(4);
      await new Promise((resolve) => setTimeout(resolve, 500));

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Authentication process failed:', error);
      setError(
        error.message === 'WebAuthn is not supported in this browser'
          ? 'Biometric authentication is not supported in your browser. Please use a modern browser like Chrome, Firefox, or Edge.'
          : error.message ||
              'Authentication failed. Please try again or use an alternative method.'
      );
      setStep(0);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setStep(0);
      setError('');
      onClose();
    }
  };

  const getActionText = () => {
    switch (actionType) {
      case 'clock-in':
        return 'Clock In';
      case 'clock-out':
        return 'Clock Out';
      default:
        return 'Continue';
    }
  };

  const steps = [
    {
      label: 'Ready to Start',
      description:
        'Click the button below to begin the secure authentication process.',
      icon: CheckCircleIcon,
    },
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
      label: 'Success',
      description: 'Authentication completed successfully!',
      icon: CheckCircleIcon,
    },
  ];

  // Custom StepIcon component
  const CustomStepIcon = ({
    active,
    completed,
    icon: IconComponent,
    loading,
  }) => {
    if (loading) {
      return <CircularProgress size={24} />;
    }

    return (
      <IconComponent
        color={completed ? 'primary' : active ? 'primary' : 'disabled'}
      />
    );
  };

  if (!isSupported) {
    return (
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <FingerprintIcon color="error" />
            <Typography variant="h6">Authentication Not Supported</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Your browser doesn't support WebAuthn biometric authentication.
          </Alert>
          <Typography variant="body2" color="textSecondary">
            Please use a modern browser like Chrome, Firefox, or Edge that
            supports biometric authentication (fingerprint, face recognition, or
            security keys).
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <FingerprintIcon color="primary" />
          <Typography variant="h6">Secure {getActionText()}</Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body1" gutterBottom>
          To {getActionText().toLowerCase()} securely, please complete the
          following verification steps:
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Stepper activeStep={step} orientation="vertical" sx={{ mt: 2 }}>
          {steps.map((stepItem, index) => (
            <Step key={stepItem.label}>
              <StepLabel
                StepIconComponent={(props) => (
                  <CustomStepIcon
                    {...props}
                    icon={stepItem.icon}
                    loading={index === step && loading}
                  />
                )}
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
        <Button onClick={handleClose} disabled={loading} variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={handleAuthenticate}
          disabled={loading || step > 0}
          variant="contained"
          startIcon={
            loading ? <CircularProgress size={20} /> : <FingerprintIcon />
          }
        >
          {loading ? 'Processing...' : `Start Secure ${getActionText()}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default WebAuthnDialog;

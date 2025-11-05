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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  Save as SaveIcon,
  MyLocation as MyLocationIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  GpsFixed as GpsFixedIcon,
} from '@mui/icons-material';
import { geofenceService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const GeofenceHQ = () => {
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [hqZone, setHqZone] = useState({
    name: 'University Main Campus',
    latitude: 6.5244, // Ensure these are numbers, not strings
    longitude: 3.3792, // Ensure these are numbers, not strings
    radius_meters: 500,
  });
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    fetchHQZone();
  }, []);

  const fetchHQZone = async () => {
    try {
      setLoading(true);
      const zone = await geofenceService.getHQ();
      if (zone) {
        // Ensure coordinates are numbers
        setHqZone({
          ...zone,
          latitude: Number(zone.latitude),
          longitude: Number(zone.longitude),
          radius_meters: Number(zone.radius_meters),
        });
      }
    } catch (err) {
      console.error('Error fetching HQ zone:', err);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    setGettingLocation(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };
        setCurrentLocation(location);
        setGettingLocation(false);
        setLocationDialogOpen(true);
      },
      (error) => {
        console.error('Error getting location:', error);
        let errorMessage = 'Failed to get current location. ';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage +=
              'Please enable location permissions in your browser.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out.';
            break;
          default:
            errorMessage += 'An unknown error occurred.';
            break;
        }

        setError(errorMessage);
        setGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const useCurrentLocation = () => {
    if (currentLocation) {
      setHqZone((prev) => ({
        ...prev,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      }));
      setSuccess(
        `Location set to your current position (Accuracy: ${Math.round(
          currentLocation.accuracy
        )}m)`
      );
      setLocationDialogOpen(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setHqZone((prev) => ({
      ...prev,
      [name]:
        name === 'radius_meters' || name === 'latitude' || name === 'longitude'
          ? Number(value)
          : value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      // Validate coordinates
      if (hqZone.latitude < -90 || hqZone.latitude > 90) {
        setError('Latitude must be between -90 and 90');
        return;
      }
      if (hqZone.longitude < -180 || hqZone.longitude > 180) {
        setError('Longitude must be between -180 and 180');
        return;
      }
      if (hqZone.radius_meters < 10 || hqZone.radius_meters > 5000) {
        setError('Radius must be between 10 and 5000 meters');
        return;
      }

      // If HQ exists, update it; otherwise create new
      const zones = await geofenceService.getAll();
      const existingHQ = zones.find((zone) => zone.is_hq);

      if (existingHQ) {
        await geofenceService.update(existingHQ.id, { ...hqZone, is_hq: true });
      } else {
        await geofenceService.create({ ...hqZone, is_hq: true });
      }

      setSuccess(
        'Headquarters location updated successfully! Staff can now only clock in within this area.'
      );
    } catch (err) {
      setError('Failed to save headquarters location');
    } finally {
      setSaving(false);
    }
  };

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
        University Headquarters Location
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

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography
              variant="h6"
              gutterBottom
              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <LocationIcon color="primary" />
              Campus Location Settings
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Campus Name"
                  name="name"
                  value={hqZone.name}
                  onChange={handleInputChange}
                  margin="normal"
                  helperText="Name of your university campus"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Latitude"
                  name="latitude"
                  type="number"
                  value={hqZone.latitude}
                  onChange={handleInputChange}
                  margin="normal"
                  inputProps={{
                    step: '0.000001',
                    min: -90,
                    max: 90,
                  }}
                  helperText="GPS latitude coordinate (-90 to 90)"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Longitude"
                  name="longitude"
                  type="number"
                  value={hqZone.longitude}
                  onChange={handleInputChange}
                  margin="normal"
                  inputProps={{
                    step: '0.000001',
                    min: -180,
                    max: 180,
                  }}
                  helperText="GPS longitude coordinate (-180 to 180)"
                />
              </Grid>

              <Grid item xs={12}>
                <Box
                  sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}
                >
                  <Button
                    variant="outlined"
                    startIcon={
                      gettingLocation ? (
                        <CircularProgress size={20} />
                      ) : (
                        <MyLocationIcon />
                      )
                    }
                    onClick={getCurrentLocation}
                    disabled={gettingLocation || !isAdmin}
                  >
                    {gettingLocation
                      ? 'Getting Location...'
                      : 'Use My Current Location'}
                  </Button>
                  <Typography variant="body2" color="textSecondary">
                    Set coordinates using your device's GPS
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Attendance Radius (meters)"
                  name="radius_meters"
                  type="number"
                  value={hqZone.radius_meters}
                  onChange={handleInputChange}
                  margin="normal"
                  inputProps={{
                    min: 10,
                    max: 5000,
                  }}
                  helperText="Maximum distance from campus for valid attendance (10-5000 meters)"
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                startIcon={
                  saving ? <CircularProgress size={20} /> : <SaveIcon />
                }
                onClick={handleSave}
                disabled={saving || !isAdmin}
                sx={{ borderRadius: 2 }}
              >
                {saving ? 'Saving...' : 'Save Campus Location'}
              </Button>

              {isAdmin && (
                <Button
                  variant="outlined"
                  onClick={getCurrentLocation}
                  disabled={gettingLocation}
                  startIcon={
                    gettingLocation ? (
                      <CircularProgress size={20} />
                    ) : (
                      <GpsFixedIcon />
                    )
                  }
                >
                  {gettingLocation ? 'Locating...' : 'Quick Set Location'}
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 3, mb: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                About Geofencing
              </Typography>
              <Typography variant="body2" color="textSecondary" paragraph>
                Set the main campus location where staff can clock in/out.
                Attendance will only be valid when within the specified radius.
              </Typography>

              <Typography variant="body2" color="textSecondary" paragraph>
                <strong>Current Settings:</strong>
              </Typography>
              <Box sx={{ pl: 1 }}>
                <Typography variant="body2" color="textSecondary">
                  • Campus: {hqZone.name}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  • Radius: {hqZone.radius_meters} meters
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  • Coordinates: {Number(hqZone.latitude || 0).toFixed(6)},{' '}
                  {Number(hqZone.longitude || 0).toFixed(6)}
                </Typography>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Location Tips
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <MyLocationIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Use Current Location"
                    secondary="Tap the button to automatically set coordinates"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <LocationIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Set Radius"
                    secondary="Adjust based on campus size (100-1000m recommended)"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <GpsFixedIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Staff Restrictions"
                    secondary="Staff must be within this area to clock in"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Location Confirmation Dialog */}
      <Dialog
        open={locationDialogOpen}
        onClose={() => setLocationDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <MyLocationIcon color="primary" />
            Confirm Location
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Use your current location for the campus headquarters?
          </Typography>

          {currentLocation && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2" fontWeight="bold">
                Detected Location:
              </Typography>
              <Typography variant="body2">
                Latitude: {Number(currentLocation?.latitude || 0).toFixed(6)}
              </Typography>
              <Typography variant="body2">
                Longitude: {Number(currentLocation?.longitude || 0).toFixed(6)}
              </Typography>
            </Box>
          )}

          <Alert severity="info" sx={{ mt: 2 }}>
            This will update the campus coordinates. Staff will need to be
            within the set radius to clock in.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLocationDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={useCurrentLocation}
            variant="contained"
            startIcon={<LocationIcon />}
          >
            Use This Location
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GeofenceHQ;

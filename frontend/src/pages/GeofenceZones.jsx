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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { geofenceService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const GeofenceZones = () => {
  const { isAdmin } = useAuth();
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    latitude: '',
    longitude: '',
    radius_meters: 100,
  });

  useEffect(() => {
    fetchZones();
  }, []);

  const fetchZones = async () => {
    try {
      setLoading(true);
      const zonesData = await geofenceService.getAll();
      setZones(zonesData);
    } catch (err) {
      setError('Failed to fetch geofence zones');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (zone = null) => {
    if (zone) {
      setEditingZone(zone);
      setFormData({
        name: zone.name,
        latitude: zone.latitude,
        longitude: zone.longitude,
        radius_meters: zone.radius_meters,
      });
    } else {
      setEditingZone(null);
      setFormData({
        name: '',
        latitude: '',
        longitude: '',
        radius_meters: 100,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingZone(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'radius_meters' ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingZone) {
        await geofenceService.update(editingZone.id, formData);
        setSuccess('Zone updated successfully');
      } else {
        await geofenceService.create(formData);
        setSuccess('Zone created successfully');
      }
      handleCloseDialog();
      fetchZones();
    } catch (err) {
      setError('Failed to save zone');
    }
  };

  const handleDelete = async (zoneId) => {
    if (window.confirm('Are you sure you want to delete this zone?')) {
      try {
        await geofenceService.delete(zoneId);
        setSuccess('Zone deleted successfully');
        fetchZones();
      } catch (err) {
        setError('Failed to delete zone');
      }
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
        Campus Zones Management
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

      <Paper sx={{ p: 3, borderRadius: 5 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Typography variant="h6">Campus Zones ({zones.length})</Typography>

          {isAdmin && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
            >
              Add New Zone
            </Button>
          )}
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Zone Name</TableCell>
                <TableCell>Coordinates</TableCell>
                <TableCell>Radius</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {zones.map((zone) => (
                <TableRow key={zone.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LocationIcon color="action" />
                      <Typography variant="body2" fontWeight="bold">
                        {zone.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {zone.latitude}, {zone.longitude}
                  </TableCell>
                  <TableCell>{zone.radius_meters}m</TableCell>
                  <TableCell>
                    <Chip
                      label={zone.is_hq ? 'Headquarters' : 'Branch Campus'}
                      color={zone.is_hq ? 'primary' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {isAdmin && (
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton
                          color="primary"
                          onClick={() => handleOpenDialog(zone)}
                        >
                          <EditIcon />
                        </IconButton>
                        {!zone.is_hq && (
                          <IconButton
                            color="error"
                            onClick={() => handleDelete(zone.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        )}
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {zones.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <LocationIcon
              sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }}
            />
            <Typography variant="h6" color="textSecondary" gutterBottom>
              No campus zones configured
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Add campus zones to enable location-based attendance tracking.
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Add/Edit Zone Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingZone ? 'Edit Campus Zone' : 'Add New Campus Zone'}
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              fullWidth
              label="Zone Name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              margin="normal"
              helperText="e.g., Main Campus, Medical Campus, Engineering Building"
            />
            <TextField
              fullWidth
              label="Latitude"
              name="latitude"
              type="number"
              value={formData.latitude}
              onChange={handleInputChange}
              required
              margin="normal"
              inputProps={{ step: '0.000001' }}
            />
            <TextField
              fullWidth
              label="Longitude"
              name="longitude"
              type="number"
              value={formData.longitude}
              onChange={handleInputChange}
              required
              margin="normal"
              inputProps={{ step: '0.000001' }}
            />
            <TextField
              fullWidth
              label="Radius (meters)"
              name="radius_meters"
              type="number"
              value={formData.radius_meters}
              onChange={handleInputChange}
              required
              margin="normal"
              helperText="Attendance will be valid within this radius"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingZone ? 'Update Zone' : 'Create Zone'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default GeofenceZones;

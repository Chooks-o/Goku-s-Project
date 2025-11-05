const Geofence = require('../models/geofenceModel');

// Helper function to calculate distance using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in meters
};

const validateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    // Validate input
    if (!latitude || !longitude) {
      return res.status(400).json({
        error: 'Latitude and longitude are required',
      });
    }

    // Validate coordinate ranges
    if (
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        error:
          'Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180',
      });
    }

    // Get the HQ geofence (main campus)
    const hqZone = await Geofence.findHQ();

    if (!hqZone) {
      return res.status(404).json({
        error:
          'No campus location configured. Please set up the campus location first.',
      });
    }

    // Calculate distance between user location and campus
    const distance = calculateDistance(
      parseFloat(latitude),
      parseFloat(longitude),
      parseFloat(hqZone.latitude),
      parseFloat(hqZone.longitude)
    );

    const isWithinGeofence = distance <= hqZone.radius_meters;

    res.json({
      isWithinGeofence,
      distance: Math.round(distance),
      radius: hqZone.radius_meters,
      campusLocation: {
        latitude: hqZone.latitude,
        longitude: hqZone.longitude,
        name: hqZone.name,
        radius_meters: hqZone.radius_meters,
      },
      userLocation: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      },
      message: isWithinGeofence
        ? `You are within campus boundaries (${Math.round(
            distance
          )}m from center)`
        : `You are ${Math.round(
            distance
          )}m from campus center. Must be within ${
            hqZone.radius_meters
          }m radius.`,
    });
  } catch (error) {
    console.error('Location validation error:', error);
    res.status(500).json({
      error: 'Failed to validate location',
    });
  }
};

const getAllZones = async (req, res) => {
  try {
    const zones = await Geofence.findAll();
    res.json(zones);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getHQ = async (req, res) => {
  try {
    const hq = await Geofence.findHQ();
    res.json(hq);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const createZone = async (req, res) => {
  try {
    const { name, latitude, longitude, radius_meters, is_hq } = req.body;
    const zoneId = await Geofence.create({
      name,
      latitude,
      longitude,
      radius_meters,
      is_hq,
    });
    res.status(201).json({ message: 'Zone created successfully', zoneId });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateZone = async (req, res) => {
  try {
    const updated = await Geofence.update(req.params.id, req.body);
    if (updated) {
      res.json({ message: 'Zone updated successfully' });
    } else {
      res.status(404).json({ message: 'Zone not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteZone = async (req, res) => {
  try {
    const deleted = await Geofence.delete(req.params.id);
    if (deleted) {
      res.json({ message: 'Zone deleted successfully' });
    } else {
      res.status(404).json({ message: 'Zone not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getAllZones,
  getHQ,
  createZone,
  updateZone,
  deleteZone,
  validateLocation, // Add this export
};

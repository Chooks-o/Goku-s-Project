const express = require('express');
const {
  getAllZones,
  getHQ,
  createZone,
  updateZone,
  deleteZone,
  validateLocation, // Add this import
} = require('../controllers/geofenceController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All routes protected

router.get('/', admin, getAllZones);
router.get('/hq', getHQ);
router.post('/', admin, createZone);
router.put('/:id', admin, updateZone);
router.delete('/:id', admin, deleteZone);

// ADD THIS NEW ROUTE - for location validation
router.post('/validate-location', validateLocation);

module.exports = router;

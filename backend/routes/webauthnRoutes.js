// routes/webauthnRoutes.js
const express = require('express');
const {
  getRegistrationOptions,
  verifyRegistration,
  getAuthChallenge,
  verifyAuthentication,
} = require('../controllers/webauthnController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All routes require auth

// Registration flow
router.post('/register-challenge', getRegistrationOptions);
router.post('/verify-registration', verifyRegistration);

// Authentication flow
router.post('/auth-challenge', getAuthChallenge);
router.post('/verify-authentication', verifyAuthentication);

module.exports = router;

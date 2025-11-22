// routes/webauthnRoutes.js
const express = require('express');
const {
  getRegistrationOptions,
  verifyRegistration,
  getAuthChallenge,
  verifyAuthentication,
  hasCredentials,
  getMyCredentials,
  deleteCredential,
} = require('../controllers/webauthnController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All routes require authentication

// Registration flow
router.post('/register-challenge', getRegistrationOptions);
router.post('/verify-registration', verifyRegistration);

// Authentication flow
router.post('/auth-challenge', getAuthChallenge);
router.post('/verify-authentication', verifyAuthentication);

// Credential management
router.get('/has-credentials', hasCredentials);
router.get('/my-credentials', getMyCredentials);
router.delete('/credential/:credentialId', deleteCredential);

module.exports = router;

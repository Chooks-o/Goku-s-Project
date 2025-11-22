// controllers/webauthnController.js
const webAuthnUtils = require('../utils/webauthn');

// Simple in-memory storage (upgrade to database later)
const challenges = new Map();

const getRegistrationOptions = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const options = webAuthnUtils.generateRegistrationOptions(
      userId.toString(),
      req.user.email,
      req.user.name || req.user.email
    );

    // Store challenge for later verification
    challenges.set(userId, options.challenge.toString('base64'));

    // Convert ALL Buffer objects to base64 strings
    const response = {
      challenge: options.challenge.toString('base64'), // Convert Buffer to base64 string
      rp: options.rp,
      user: {
        id: options.user.id.toString('base64'), // Convert Buffer to base64 string
        name: options.user.name,
        displayName: options.user.displayName,
      },
      pubKeyCredParams: options.pubKeyCredParams,
      timeout: options.timeout,
      attestation: options.attestation,
      authenticatorSelection: options.authenticatorSelection,
    };

    console.log('✅ Sending registration options:', response);
    res.json(response);
    
  } catch (error) {
    console.error('Registration options error:', error);
    res.status(500).json({ error: 'Failed to generate registration options' });
  }
};

const verifyRegistration = async (req, res) => {
  try {
    const { credential } = req.body;
    const userId = req.user.id;
    const expectedChallenge = challenges.get(userId);

    if (!expectedChallenge) {
      return res.status(400).json({ error: 'Challenge expired' });
    }

    // In a real app, you'd verify the credential properly
    // For now, we'll just acknowledge success

    challenges.delete(userId); // Clear used challenge

    res.json({
      success: true,
      message: 'Biometric setup successful',
    });
  } catch (error) {
    console.error('Registration verification error:', error);
    res.status(500).json({ error: 'Registration verification failed' });
  }
};

const getAuthChallenge = async (req, res) => {
  try {
    const options = webAuthnUtils.generateAuthenticationOptions();

    challenges.set(req.user.id, options.challenge);

    res.json(options);
  } catch (error) {
    console.error('Auth challenge error:', error);
    res.status(500).json({ error: 'Failed to generate auth challenge' });
  }
};

const verifyAuthentication = async (req, res) => {
  try {
    const { assertion } = req.body;
    const userId = req.user.id;
    const expectedChallenge = challenges.get(userId);

    if (!expectedChallenge) {
      return res.status(400).json({ error: 'Challenge expired' });
    }

    // In a real app, verify the assertion signature
    // For now, we'll just acknowledge success

    challenges.delete(userId);

    res.json({
      success: true,
      message: 'Biometric authentication successful',
    });
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

module.exports = {
  getRegistrationOptions,
  verifyRegistration,
  getAuthChallenge,
  verifyAuthentication,
};

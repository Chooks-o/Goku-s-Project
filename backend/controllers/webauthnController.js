// controllers/webauthnController.js
const WebAuthnCredential = require('../models/WebAuthnCredential');
const webAuthnUtils = require('../utils/webauthn');

// Store challenges temporarily (use Redis in production)
const challenges = new Map();

// Get registration options
const getRegistrationOptions = async (req, res) => {
  try {
    const { username, displayName } = req.body;
    const userId = req.user.id;

    console.log('Getting registration options for user:', userId);

    // Check if user already has credentials
    const existingCredentials = await WebAuthnCredential.find({ userId });
    if (existingCredentials.length > 0) {
      return res.status(400).json({
        error: 'Biometric authentication already setup for this user',
      });
    }

    const options = await webAuthnUtils.generateRegistrationOptions(
      userId,
      username || req.user.email,
      displayName || req.user.name
    );

    // Store challenge for verification
    challenges.set(userId, options.challenge.toString('base64'));

    res.json({
      challenge: options.challenge.toString('base64'),
      rp: options.rp,
      user: {
        id: Buffer.from(options.user.id).toString('base64'),
        name: options.user.name,
        displayName: options.user.displayName,
      },
      pubKeyCredParams: options.pubKeyCredParams,
      timeout: options.timeout,
      attestation: options.attestation,
      authenticatorSelection: options.authenticatorSelection,
    });
  } catch (error) {
    console.error('Registration options error:', error);
    res.status(500).json({ error: 'Failed to generate registration options' });
  }
};

// Verify registration and save credential
const verifyRegistration = async (req, res) => {
  try {
    const { credential } = req.body;
    const userId = req.user.id;
    const expectedChallenge = challenges.get(userId);

    if (!expectedChallenge) {
      return res.status(400).json({ error: 'Challenge expired or not found' });
    }

    const verification = await webAuthnUtils.verifyRegistration(
      credential,
      expectedChallenge
    );

    if (verification.verified) {
      // Save credential to database
      const webAuthnCredential = new WebAuthnCredential({
        userId: userId,
        credentialId: credential.id,
        publicKey: credential.rawId,
        deviceType: detectDeviceType(req),
        lastUsed: new Date(),
      });

      await webAuthnCredential.save();

      // Clear challenge
      challenges.delete(userId);

      res.json({
        success: true,
        credentialId: credential.id,
        message: 'Biometric authentication setup successfully',
      });
    } else {
      res
        .status(400)
        .json({
          error: verification.error || 'Registration verification failed',
        });
    }
  } catch (error) {
    console.error('Registration verification error:', error);

    if (error.code === 11000) {
      res.status(400).json({ error: 'This device is already registered' });
    } else {
      res.status(500).json({ error: 'Registration verification failed' });
    }
  }
};

// Get authentication options
const getAuthChallenge = async (req, res) => {
  try {
    const userId = req.user.id;

    console.log('Getting auth challenge for user:', userId);

    // Get user's credentials from database
    const credentials = await WebAuthnCredential.find({ userId });

    const options = await webAuthnUtils.generateAuthenticationOptions(
      credentials
    );

    // Store challenge for verification
    challenges.set(userId, options.challenge.toString('base64'));

    res.json({
      challenge: options.challenge.toString('base64'),
      timeout: options.timeout,
      rpId: options.rpId,
      allowCredentials: options.allowCredentials.map((cred) => ({
        ...cred,
        id: cred.id.toString('base64'),
      })),
      userVerification: options.userVerification,
    });
  } catch (error) {
    console.error('Auth challenge error:', error);
    res
      .status(500)
      .json({ error: 'Failed to generate authentication challenge' });
  }
};

// Verify authentication
const verifyAuthentication = async (req, res) => {
  try {
    const { assertion } = req.body;
    const userId = req.user.id;
    const expectedChallenge = challenges.get(userId);

    if (!expectedChallenge) {
      return res.status(400).json({ error: 'Challenge expired or not found' });
    }

    const verification = await webAuthnUtils.verifyAuthentication(
      assertion,
      expectedChallenge
    );

    if (verification.verified) {
      // Update credential counter and last used
      await WebAuthnCredential.findOneAndUpdate(
        { credentialId: assertion.id },
        {
          $inc: { counter: 1 },
          lastUsed: new Date(),
        }
      );

      // Clear challenge
      challenges.delete(userId);

      res.json({
        success: true,
        userId: userId,
        method: verification.method,
        message: 'Biometric authentication successful',
      });
    } else {
      res
        .status(400)
        .json({
          error: verification.error || 'Authentication verification failed',
        });
    }
  } catch (error) {
    console.error('Authentication verification error:', error);
    res.status(500).json({ error: 'Authentication verification failed' });
  }
};

// Check if user has credentials
const hasCredentials = async (req, res) => {
  try {
    const credentials = await WebAuthnCredential.find({ userId: req.user.id });
    res.json({
      hasCredentials: credentials.length > 0,
      count: credentials.length,
    });
  } catch (error) {
    console.error('Has credentials error:', error);
    res.status(500).json({ error: 'Failed to check credentials' });
  }
};

// Get user's credentials
const getMyCredentials = async (req, res) => {
  try {
    const credentials = await WebAuthnCredential.find({ userId: req.user.id })
      .select('deviceType lastUsed createdAt')
      .sort({ lastUsed: -1 });

    res.json({ credentials });
  } catch (error) {
    console.error('Get credentials error:', error);
    res.status(500).json({ error: 'Failed to get credentials' });
  }
};

// Delete a credential
const deleteCredential = async (req, res) => {
  try {
    const { credentialId } = req.params;

    const credential = await WebAuthnCredential.findOneAndDelete({
      _id: credentialId,
      userId: req.user.id,
    });

    if (!credential) {
      return res.status(404).json({ error: 'Credential not found' });
    }

    res.json({
      success: true,
      message: 'Biometric credential removed successfully',
    });
  } catch (error) {
    console.error('Delete credential error:', error);
    res.status(500).json({ error: 'Failed to delete credential' });
  }
};

// Detect device type from user agent (simplified)
const detectDeviceType = (req) => {
  const ua = req.headers['user-agent'] || '';
  if (ua.includes('Windows')) return 'windows';
  if (ua.includes('Android')) return 'android';
  if (ua.includes('iPhone') || ua.includes('iPad')) return 'ios';
  if (ua.includes('Mac')) return 'mac';
  return 'other';
};

module.exports = {
  getRegistrationOptions,
  verifyRegistration,
  getAuthChallenge,
  verifyAuthentication,
  hasCredentials,
  getMyCredentials,
  deleteCredential,
};

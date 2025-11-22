// utils/webauthn.js
const crypto = require('crypto');

class WebAuthnUtils {
  generateChallenge() {
    return crypto.randomBytes(32).toString('base64');
  }

  // Simple registration options
  generateRegistrationOptions(userId, username, displayName) {
    const challenge = this.generateChallenge();

    return {
      challenge: Buffer.from(challenge, 'base64'), // This is fine, but we'll convert in controller
      rp: {
        name: 'Attendance System',
        id: process.env.RP_ID || 'localhost',
      },
      user: {
        id: Buffer.from(userId), // This will be converted in controller
        name: username,
        displayName: displayName,
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 }, // ES256
        { type: 'public-key', alg: -257 }, // RS256
      ],
      timeout: 120000,
      attestation: 'none',
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        requireResidentKey: false,
      },
    };
  }

  // Simple authentication options
  generateAuthenticationOptions() {
    return {
      challenge: this.generateChallenge(),
      timeout: 45000,
      rpId: process.env.RP_ID || 'localhost',
      userVerification: 'required',
    };
  }
}

module.exports = new WebAuthnUtils();

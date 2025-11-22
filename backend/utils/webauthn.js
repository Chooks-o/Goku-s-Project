// utils/webauthn.js
const crypto = require('crypto');

class WebAuthnUtils {
  // Generate random base64 challenge
  generateChallenge() {
    return crypto.randomBytes(32).toString('base64');
  }

  // Generate registration options
  async generateRegistrationOptions(userId, username, displayName) {
    const challenge = this.generateChallenge();

    return {
      challenge: Buffer.from(challenge, 'base64'),
      rp: {
        name: 'Attendance System',
        id: process.env.RP_ID || 'localhost',
      },
      user: {
        id: Buffer.from(userId.toString()),
        name: username,
        displayName: displayName || username,
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 }, // ES256
        { type: 'public-key', alg: -257 }, // RS256
      ],
      timeout: 60000,
      attestation: 'none',
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        requireResidentKey: false,
        userVerification: 'required',
      },
    };
  }

  // Generate authentication options
  async generateAuthenticationOptions(credentials = []) {
    const challenge = this.generateChallenge();

    return {
      challenge: Buffer.from(challenge, 'base64'),
      timeout: 45000,
      rpId: process.env.RP_ID || 'localhost',
      allowCredentials: credentials.map((cred) => ({
        type: 'public-key',
        id: Buffer.from(cred.credentialId, 'base64'),
        transports: ['internal'],
      })),
      userVerification: 'required',
    };
  }

  // Verify registration (simplified)
  async verifyRegistration(credential, expectedChallenge) {
    try {
      // Basic verification - in production use proper library like @simplewebauthn/server
      const clientDataJSON = JSON.parse(
        Buffer.from(credential.clientDataJSON, 'base64').toString()
      );

      // Verify challenge
      const challengeBuffer = Buffer.from(expectedChallenge, 'base64');
      const clientChallenge = Buffer.from(clientDataJSON.challenge, 'base64');

      if (!challengeBuffer.equals(clientChallenge)) {
        throw new Error('Challenge mismatch');
      }

      return {
        verified: true,
        credential: {
          id: credential.id,
          publicKey: credential.rawId,
          counter: 0,
        },
      };
    } catch (error) {
      console.error('Registration verification failed:', error);
      return { verified: false, error: error.message };
    }
  }

  // Verify authentication (simplified)
  async verifyAuthentication(assertion, expectedChallenge) {
    try {
      const clientDataJSON = JSON.parse(
        Buffer.from(assertion.clientDataJSON, 'base64').toString()
      );

      // Verify challenge
      const challengeBuffer = Buffer.from(expectedChallenge, 'base64');
      const clientChallenge = Buffer.from(clientDataJSON.challenge, 'base64');

      if (!challengeBuffer.equals(clientChallenge)) {
        throw new Error('Challenge mismatch');
      }

      return {
        verified: true,
        method: 'biometric',
      };
    } catch (error) {
      console.error('Authentication verification failed:', error);
      return { verified: false, error: error.message };
    }
  }
}

module.exports = new WebAuthnUtils();

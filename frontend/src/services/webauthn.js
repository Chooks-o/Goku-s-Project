// WebAuthn Service for Windows Hello biometric authentication
class WebAuthnService {
  constructor() {
    this.isSupported = this.checkSupport();
  }

  checkSupport() {
    return !!(
      typeof window !== 'undefined' &&
      window.PublicKeyCredential &&
      window.navigator.credentials &&
      window.navigator.credentials.create
    );
  }

  // Check if Windows Hello is specifically available
  async isWindowsHelloAvailable() {
    if (!this.isSupported) return false;

    try {
      const result =
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      return result;
    } catch (error) {
      console.log('Windows Hello check failed:', error);
      return false;
    }
  }

  // Windows Hello specific authentication
  async authenticateWithWindowsHello() {
    if (!this.isSupported) {
      throw new Error('WebAuthn is not supported in this browser');
    }

    const isWH = await this.isWindowsHelloAvailable();
    if (!isWH) {
      throw new Error('Windows Hello is not available on this device');
    }

    try {
      const challenge = this.generateChallenge();

      // Configuration specifically for Windows Hello
      const publicKey = {
        challenge: challenge,
        timeout: 45000,
        rpId: window.location.hostname,

        // Critical: These settings prevent passkey creation
        authenticatorSelection: {
          authenticatorAttachment: 'platform', // Force platform authenticator (Windows Hello)
          userVerification: 'required', // Require biometrics
          requireResidentKey: false, // NO passkey
          residentKey: 'discouraged', // NO passkey
        },

        // Empty array allows any platform authenticator
        allowCredentials: [],

        // Extensions to prefer Windows Hello
        extensions: {
          appid: window.location.origin,
          credProps: false, // Disable credential properties to avoid passkey prompts
        },
      };

      console.log('Starting Windows Hello authentication...');

      const assertion = await navigator.credentials.get({
        publicKey: publicKey,
        signal: AbortSignal.timeout(45000), // Timeout after 45 seconds
      });

      console.log('Windows Hello authentication successful');
      return {
        success: true,
        method: 'windows-hello',
        credential: this.credentialToJSON(assertion),
      };
    } catch (error) {
      console.error('Windows Hello authentication failed:', error);

      if (error.name === 'NotAllowedError') {
        throw new Error(
          'Windows Hello authentication was cancelled. Please try again and allow the prompt.'
        );
      } else if (error.name === 'NotSupportedError') {
        throw new Error('Windows Hello is not supported on this device.');
      } else if (error.name === 'AbortError') {
        throw new Error('Authentication timed out. Please try again.');
      } else {
        throw new Error(
          `Windows Hello authentication failed: ${error.message}`
        );
      }
    }
  }

  // Simple authentication that explicitly avoids passkeys
  async authenticateSimple() {
    if (!this.isSupported) {
      throw new Error('WebAuthn is not supported in this browser');
    }

    try {
      const challenge = this.generateChallenge();

      // Minimal configuration that should trigger Windows Hello
      const publicKey = {
        challenge: challenge,
        rpId: window.location.hostname,
        timeout: 30000,
        userVerification: 'required', // Force user verification (biometrics)
        allowCredentials: [], // Allow any authenticator
      };

      console.log('Starting simple WebAuthn authentication...');

      const assertion = await navigator.credentials.get({
        publicKey: publicKey,
      });

      console.log('Simple authentication successful');
      return { success: true };
    } catch (error) {
      console.warn('Simple authentication failed:', error);
      throw new Error('BIOMETRIC_FAILED');
    }
  }

  // Main authenticate method - tries Windows Hello first, then falls back
  async authenticate() {
    try {
      // First try Windows Hello specifically
      return await this.authenticateWithWindowsHello();
    } catch (error) {
      console.log('Windows Hello failed, trying simple method:', error);

      // Fall back to simple method
      try {
        return await this.authenticateSimple();
      } catch (simpleError) {
        console.log('All authentication methods failed:', simpleError);
        throw new Error(
          'Biometric authentication unavailable. Please use regular clock in/out.'
        );
      }
    }
  }

  // Generate challenge
  generateChallenge() {
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    return array;
  }

  // Convert credential to JSON (simplified)
  credentialToJSON(credential) {
    if (!credential) return null;

    return {
      id: credential.id,
      type: credential.type,
    };
  }

  // Get authentication method information
  async getAuthMethodInfo() {
    const isWH = await this.isWindowsHelloAvailable();

    return {
      windowsHello: isWH,
      supported: this.isSupported,
      secureContext: this.isSecureContext(),
      methods: isWH ? ['Windows Hello'] : ['Not Available'],
    };
  }

  isSecureContext() {
    return window.isSecureContext;
  }
}

export const webAuthnService = new WebAuthnService();

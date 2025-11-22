// services/webauthn.js
class WebAuthnService {
  constructor() {
    this.isSupported = this.checkSupport();
  }

  checkSupport() {
    return !!(
      typeof window !== 'undefined' &&
      window.PublicKeyCredential &&
      window.navigator.credentials &&
      window.navigator.credentials.create &&
      window.isSecureContext
    );
  }

  // Get auth headers with token
  getAuthHeaders() {
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  // Check if platform authenticator is available (Windows Hello, Face ID, etc)
  async isPlatformAuthenticatorAvailable() {
    if (!this.isSupported) return false;

    try {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch (error) {
      console.log('Platform authenticator check failed:', error);
      return false;
    }
  }

  // Register a new credential for the user
  async register(userId, username, displayName) {
    if (!this.isSupported) {
      throw new Error('WebAuthn is not supported in this browser');
    }

    try {
      // Get challenge from server
      const challengeResponse = await fetch(
        '/api/webauthn/register-challenge',
        {
          method: 'POST',
          headers: this.getAuthHeaders(),
          body: JSON.stringify({
            userId,
            username,
            displayName: displayName || username,
          }),
        }
      );

      if (!challengeResponse.ok) {
        const errorData = await challengeResponse.json().catch(() => ({}));
        throw new Error(
          errorData.error || 'Failed to get registration challenge'
        );
      }

      const options = await challengeResponse.json();

      // Prepare public key for credential creation
      const publicKey = {
        challenge: this.base64ToArray(options.challenge),
        rp: options.rp,
        user: {
          id: this.base64ToArray(options.user.id),
          name: options.user.name,
          displayName: options.user.displayName,
        },
        pubKeyCredParams: options.pubKeyCredParams,
        timeout: options.timeout,
        attestation: options.attestation,
        authenticatorSelection: options.authenticatorSelection,
      };

      console.log('Creating WebAuthn credential...');
      const credential = await navigator.credentials.create({
        publicKey: publicKey,
      });

      // Send credential to server for verification
      const verificationResponse = await fetch(
        '/api/webauthn/verify-registration',
        {
          method: 'POST',
          headers: this.getAuthHeaders(),
          body: JSON.stringify({
            credential: this.credentialToJSON(credential),
          }),
        }
      );

      if (!verificationResponse.ok) {
        const errorData = await verificationResponse.json().catch(() => ({}));
        throw new Error(errorData.error || 'Registration verification failed');
      }

      const result = await verificationResponse.json();

      if (result.success) {
        return {
          success: true,
          credentialId: result.credentialId,
          message: result.message,
        };
      } else {
        throw new Error(result.error || 'Registration failed');
      }
    } catch (error) {
      console.error('WebAuthn registration failed:', error);

      if (error.name === 'InvalidStateError') {
        throw new Error(
          'This device is already registered. Please use authentication instead.'
        );
      } else if (error.name === 'NotAllowedError') {
        throw new Error('Registration was cancelled or timed out.');
      } else if (error.name === 'NotSupportedError') {
        throw new Error(
          'Your browser or device does not support biometric authentication.'
        );
      } else {
        throw new Error(`Registration failed: ${error.message}`);
      }
    }
  }

  // Authenticate with existing credential
  async authenticate() {
    if (!this.isSupported) {
      throw new Error('WebAuthn is not supported in this browser');
    }

    try {
      // Get authentication challenge from server
      const challengeResponse = await fetch('/api/webauthn/auth-challenge', {
        method: 'POST',
        headers: this.getAuthHeaders(),
      });

      if (!challengeResponse.ok) {
        const errorData = await challengeResponse.json().catch(() => ({}));
        throw new Error(
          errorData.error || 'Failed to get authentication challenge'
        );
      }

      const publicKeyOptions = await challengeResponse.json();

      // Prepare public key for authentication
      const publicKey = {
        challenge: this.base64ToArray(publicKeyOptions.challenge),
        timeout: publicKeyOptions.timeout,
        rpId: publicKeyOptions.rpId,
        userVerification: publicKeyOptions.userVerification,
      };

      // Only include allowCredentials if we have specific credentials
      if (
        publicKeyOptions.allowCredentials &&
        publicKeyOptions.allowCredentials.length > 0
      ) {
        publicKey.allowCredentials = publicKeyOptions.allowCredentials.map(
          (cred) => ({
            type: cred.type,
            id: this.base64ToArray(cred.id),
            transports: cred.transports,
          })
        );
      }

      console.log('Starting biometric authentication...');
      const assertion = await navigator.credentials.get({
        publicKey: publicKey,
      });

      // Send assertion to server for verification
      const verificationResponse = await fetch(
        '/api/webauthn/verify-authentication',
        {
          method: 'POST',
          headers: this.getAuthHeaders(),
          body: JSON.stringify({
            assertion: this.credentialToJSON(assertion),
          }),
        }
      );

      if (!verificationResponse.ok) {
        const errorData = await verificationResponse.json().catch(() => ({}));
        throw new Error(
          errorData.error || 'Authentication verification failed'
        );
      }

      const result = await verificationResponse.json();

      if (result.success) {
        return {
          success: true,
          userId: result.userId,
          method: result.method || 'biometric',
          message: result.message,
        };
      } else {
        throw new Error(result.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('WebAuthn authentication failed:', error);

      if (error.name === 'NotAllowedError') {
        throw new Error(
          'Biometric authentication was cancelled. Please try again.'
        );
      } else if (error.name === 'NotSupportedError') {
        throw new Error(
          'Biometric authentication is not supported on this device.'
        );
      } else if (error.name === 'AbortError') {
        throw new Error('Authentication timed out. Please try again.');
      } else if (error.name === 'SecurityError') {
        throw new Error('Authentication failed due to security restrictions.');
      } else {
        throw new Error(`Biometric authentication failed: ${error.message}`);
      }
    }
  }

  // Check if user has registered credentials
  async hasCredentials() {
    try {
      const response = await fetch('/api/webauthn/has-credentials', {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        return false;
      }

      const result = await response.json();
      return result.hasCredentials;
    } catch (error) {
      console.error('Error checking credentials:', error);
      return false;
    }
  }

  // Get user's credentials
  async getMyCredentials() {
    try {
      const response = await fetch('/api/webauthn/my-credentials', {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch credentials');
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting credentials:', error);
      throw error;
    }
  }

  // Delete a credential
  async deleteCredential(credentialId) {
    try {
      const response = await fetch(`/api/webauthn/credential/${credentialId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to delete credential');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error deleting credential:', error);
      throw error;
    }
  }

  // Utility methods
  base64ToArray(base64) {
    // Handle both base64url and standard base64
    const base64url = base64.replace(/-/g, '+').replace(/_/g, '/');
    const padding =
      base64url.length % 4 === 0 ? '' : '='.repeat(4 - (base64url.length % 4));
    const base64WithPadding = base64url + padding;

    const binaryString = atob(base64WithPadding);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  arrayToBase64(array) {
    const byteArray = new Uint8Array(array);
    const binaryString = String.fromCharCode(...byteArray);
    // Use base64url for WebAuthn compatibility
    return btoa(binaryString)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  credentialToJSON(credential) {
    if (!credential) return null;

    const response = credential.response;
    const json = {
      id: credential.id,
      type: credential.type,
      rawId: this.arrayToBase64(credential.rawId),
    };

    if (response.authenticatorData) {
      json.authenticatorData = this.arrayToBase64(response.authenticatorData);
    }
    if (response.clientDataJSON) {
      json.clientDataJSON = this.arrayToBase64(response.clientDataJSON);
    }
    if (response.signature) {
      json.signature = this.arrayToBase64(response.signature);
    }
    if (response.userHandle) {
      json.userHandle = this.arrayToBase64(response.userHandle);
    }
    if (response.attestationObject) {
      json.attestationObject = this.arrayToBase64(response.attestationObject);
    }

    return json;
  }

  // Get authentication method info
  async getAuthMethodInfo() {
    const isPlatform = await this.isPlatformAuthenticatorAvailable();

    return {
      platformAuthenticator: isPlatform,
      supported: this.isSupported,
      secureContext: window.isSecureContext,
      userAgent: navigator.userAgent,
      methods: isPlatform
        ? ['Biometric (Face ID/Touch ID/Windows Hello)']
        : ['Not Available'],
    };
  }

  // Simple method to test WebAuthn support
  async testSupport() {
    const info = await this.getAuthMethodInfo();

    if (!info.supported) {
      return {
        supported: false,
        reason: 'WebAuthn not supported in this browser',
      };
    }

    if (!info.secureContext) {
      return {
        supported: false,
        reason: 'HTTPS or localhost required for WebAuthn',
      };
    }

    if (!info.platformAuthenticator) {
      return {
        supported: false,
        reason: 'Platform authenticator not available on this device',
      };
    }

    return {
      supported: true,
      reason: 'WebAuthn is fully supported',
    };
  }
}

export const webAuthnService = new WebAuthnService();

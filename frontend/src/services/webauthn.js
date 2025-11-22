// services/webauthn.js - FIXED VERSION
class WebAuthnService {
  constructor() {
    this.isSupported = this.checkSupport();
    this.baseURL = 'http://localhost:5000';

    // Bind methods to ensure 'this' context is correct
    this.getAuthHeaders = this.getAuthHeaders.bind(this);
    this.register = this.register.bind(this);
    this.authenticate = this.authenticate.bind(this);
    this.hasCredentials = this.hasCredentials.bind(this);
  }

  checkSupport = () => {
    try {
      return !!(
        typeof window !== 'undefined' &&
        window.PublicKeyCredential &&
        window.navigator.credentials &&
        window.navigator.credentials.create &&
        window.isSecureContext
      );
    } catch (error) {
      console.error('Error checking WebAuthn support:', error);
      return false;
    }
  };

  // Get auth headers with token
  getAuthHeaders = () => {
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token');
    console.log('🔑 Token for WebAuthn:', token ? 'Found' : 'NOT FOUND');

    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  };

  // Register a new credential for the user
  register = async (userId, username, displayName) => {
    if (!this.isSupported) {
      throw new Error('WebAuthn is not supported in this browser');
    }

    try {
      console.log('🔄 Starting WebAuthn registration for user:', userId);

      // Get challenge from server
      const challengeResponse = await fetch(
        `${this.baseURL}/api/webauthn/register-challenge`,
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

      console.log('🔄 Challenge response status:', challengeResponse.status);

      if (!challengeResponse.ok) {
        const errorText = await challengeResponse.text();
        console.error('❌ Challenge response error:', errorText);
        throw new Error(
          `Failed to get registration challenge: ${challengeResponse.status}`
        );
      }

      const options = await challengeResponse.json();
      console.log('✅ Received registration options:', options);
      console.log('🔍 Challenge type:', typeof options.challenge);
      console.log('🔍 Challenge value:', options.challenge);
      console.log('🔍 User ID type:', typeof options.user.id);
      console.log('🔍 User ID value:', options.user.id);

      // Prepare public key for credential creation
      const publicKey = {
        ...options,
        challenge: this.base64ToArray(options.challenge),
        user: {
          ...options.user,
          id: this.base64ToArray(options.user.id),
        },
      };

      console.log('🔄 Creating WebAuthn credential...');
      const credential = await navigator.credentials.create({
        publicKey: publicKey,
      });

      // ... rest of the method
    } catch (error) {
      // ... error handling
    }
  };

  // Authenticate with existing credential
  authenticate = async () => {
    if (!this.isSupported) {
      throw new Error('WebAuthn is not supported in this browser');
    }

    try {
      // Get authentication challenge from server
      const challengeResponse = await fetch(
        `${this.baseURL}/api/webauthn/auth-challenge`,
        {
          method: 'POST',
          headers: this.getAuthHeaders(),
        }
      );

      if (!challengeResponse.ok) {
        const errorText = await challengeResponse.text();
        throw new Error(
          `Failed to get authentication challenge: ${challengeResponse.status}`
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

      console.log('Starting biometric authentication...');
      const assertion = await navigator.credentials.get({
        publicKey: publicKey,
      });

      // Send assertion to server for verification
      const verificationResponse = await fetch(
        `${this.baseURL}/api/webauthn/verify-authentication`,
        {
          method: 'POST',
          headers: this.getAuthHeaders(),
          body: JSON.stringify({
            assertion: this.credentialToJSON(assertion),
          }),
        }
      );

      if (!verificationResponse.ok) {
        const errorText = await verificationResponse.text();
        throw new Error(
          `Authentication verification failed: ${verificationResponse.status}`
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
  };

  // Check if user has registered credentials
  hasCredentials = async () => {
    try {
      const response = await fetch(
        `${this.baseURL}/api/webauthn/has-credentials`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        return false;
      }

      const result = await response.json();
      return result.hasCredentials;
    } catch (error) {
      console.error('Error checking credentials:', error);
      return false;
    }
  };

  // Platform authenticator check
  isPlatformAuthenticatorAvailable = async () => {
    if (!this.isSupported) return false;

    try {
      const isAvailable =
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      console.log('🔍 Platform authenticator check result:', isAvailable);
      return isAvailable;
    } catch (error) {
      console.error('❌ Platform authenticator check failed:', error);
      return false;
    }
  };

  // Get authentication method info
  getAuthMethodInfo = async () => {
    try {
      console.log('🔍 Getting auth method info...');
      console.log('🔍 Basic support:', this.isSupported);
      console.log('🔍 Secure context:', window.isSecureContext);

      const isPlatform = await this.isPlatformAuthenticatorAvailable();

      console.log('✅ Final platform authenticator result:', isPlatform);

      return {
        platformAuthenticator: isPlatform,
        supported: this.isSupported,
        secureContext: window.isSecureContext,
        methods: isPlatform
          ? ['Biometric (Face ID/Touch ID/Windows Hello)']
          : ['Not Available'],
      };
    } catch (error) {
      console.error('❌ Error in getAuthMethodInfo:', error);
      return {
        platformAuthenticator: false,
        supported: this.isSupported,
        secureContext: window.isSecureContext,
        methods: ['Error: ' + error.message],
      };
    }
  };

  // Utility methods
  base64ToArray = (input) => {
    try {
      let base64String;

      // Handle different input types
      if (typeof input === 'string') {
        // It's already a base64 string
        base64String = input;
      } else if (
        input &&
        input.type === 'Buffer' &&
        Array.isArray(input.data)
      ) {
        // It's a Buffer object {type: "Buffer", data: [...]}
        console.log('🔧 Converting Buffer to base64 string');
        const uint8Array = new Uint8Array(input.data);
        base64String = btoa(String.fromCharCode(...uint8Array));
      } else if (input instanceof Uint8Array) {
        // It's a Uint8Array
        base64String = btoa(String.fromCharCode(...input));
      } else {
        throw new Error('Unsupported challenge format: ' + typeof input);
      }

      console.log('🔧 base64String to decode:', base64String);

      // Decode base64 string
      const binaryString = atob(base64String);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return bytes;
    } catch (error) {
      console.error('❌ Error in base64ToArray:', error);
      console.error('❌ Input was:', input);
      throw new Error('Failed to decode base64: ' + error.message);
    }
  };
  arrayToBase64 = (array) => {
    return btoa(String.fromCharCode(...new Uint8Array(array)));
  };

  credentialToJSON = (credential) => {
    const response = credential.response;
    return {
      id: credential.id,
      rawId: this.arrayToBase64(credential.rawId),
      type: credential.type,
      response: {
        clientDataJSON: this.arrayToBase64(response.clientDataJSON),
        ...(response.attestationObject && {
          attestationObject: this.arrayToBase64(response.attestationObject),
        }),
        ...(response.authenticatorData && {
          authenticatorData: this.arrayToBase64(response.authenticatorData),
        }),
        ...(response.signature && {
          signature: this.arrayToBase64(response.signature),
        }),
      },
    };
  };
}

export const webAuthnService = new WebAuthnService();

// models/WebAuthnCredential.js
const mongoose = require('mongoose');

const webAuthnCredentialSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    credentialId: {
      type: String,
      required: true,
      unique: true,
    },
    publicKey: {
      type: String,
      required: true,
    },
    counter: {
      type: Number,
      default: 0,
    },
    deviceType: {
      type: String,
      enum: ['windows', 'android', 'ios', 'mac', 'other'],
      default: 'other',
    },
    lastUsed: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
webAuthnCredentialSchema.index({ userId: 1 });
webAuthnCredentialSchema.index({ credentialId: 1 });

module.exports = mongoose.model('WebAuthnCredential', webAuthnCredentialSchema);

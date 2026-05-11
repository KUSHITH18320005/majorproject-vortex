const mongoose = require('mongoose');
const crypto   = require('crypto');

const OrgSchema = new mongoose.Schema({
  org_name:    { type: String, required: true },
  email:       { type: String, required: true, unique: true },
  api_key:     { type: String, unique: true,
                 default: () => 'madps_' + crypto.randomUUID().replace(/-/g, '') },
  webhook_url:    String,
  webhook_secret: { type: String, default: () => crypto.randomBytes(32).toString('hex') },
  webhook_events: { type: [String], default: ['all'] },

  brute_force_threshold: { type: Number, default: 10 },
  dos_threshold:         { type: Number, default: 50 },

  is_active: { type: Boolean, default: true },
  plan:      { type: String, enum: ['free', 'pro'], default: 'free' },

}, { timestamps: true });

module.exports = { OrgModel: mongoose.model('Org', OrgSchema) };
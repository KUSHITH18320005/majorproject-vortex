const mongoose = require("mongoose");

const LoginLogSchema = new mongoose.Schema({
  username: String,
  password: String,
  success: Boolean,
  ip: String,
  attackType: String,
  riskScore: Number,
  riskLevel: String,
  explanation: String,
  recommendation: String,
}, { timestamps: true }); // ✅ ADD THIS

module.exports = { LoginLogModel: mongoose.model("LoginLog", LoginLogSchema) };
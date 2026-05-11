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
  user_agent: String,
  http_method: String,
  url_path: String,
  payload_snippet: String,
  response_time_ms: Number,

  geo_country: String,
  geo_city: String,
  geo_lat: Number,
  geo_lon: Number,
  geo_timezone: String,
  isp: String,
  is_datacenter: Boolean,
  ip_reputation_score: Number,

  ml_prediction: String,
  ml_confidence: Number,
  meta_risk_score: Number,

  llm_report: String,
  llm_timeline: [{ time: String, event: String }],
  llm_actions: [String],
  }, { timestamps: true }); // ✅ ADD THIS

module.exports = { LoginLogModel: mongoose.model("LoginLog", LoginLogSchema) };
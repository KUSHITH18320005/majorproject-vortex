const mongoose = require("mongoose");

const XSSLogSchema = new mongoose.Schema({
ip: String,

// 🔥 keep your existing fields
payload: String,
path: String,
method: String,
user_agent: String,

geo_country: String,
geo_city: String,

// 🔥 ADD THESE (for stream + detection consistency)
attackType: {
type: String,
default: "xss",
},
riskScore: {
type: Number,
default: 70,
},
riskLevel: {
type: String,
default: "MEDIUM",
},

// 🤖 ML READY (future integration)
ml_prediction: String,
ml_confidence: Number,

}, { timestamps: true });

const XSSLogModel = mongoose.model("XSSLog", XSSLogSchema);

module.exports = { XSSLogModel };
const mongoose = require("mongoose");

const DoSLogSchema = new mongoose.Schema({
  ip: String,
  requestCount: Number,
  endpoint: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const DoSLogModel = mongoose.model("DoSLog", DoSLogSchema);

module.exports = { DoSLogModel };
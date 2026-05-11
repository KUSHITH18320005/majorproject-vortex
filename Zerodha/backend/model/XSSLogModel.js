const mongoose = require("mongoose");

const XSSLogSchema = new mongoose.Schema({
  input: String,
  type: String,
  ip: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const XSSLogModel = mongoose.model("XSSLog", XSSLogSchema);

module.exports = { XSSLogModel };
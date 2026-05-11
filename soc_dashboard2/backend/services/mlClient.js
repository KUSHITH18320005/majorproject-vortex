const axios = require("axios");

const ML_URL = process.env.ML_URL || "http://localhost:5000";

async function predictAttack(data) {
  try {
    const res = await axios.post(`${ML_URL}/predict`, data, { timeout: 2000 });
    return res.data.attack;
  } catch (e) {
    console.error("ML ERROR:", e.message);
    return "unknown";
  }
}

module.exports = { predictAttack };
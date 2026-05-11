const axios = require("axios");

const ML_URL = process.env.ML_SERVICE_URL || "http://localhost:5000";

// ML Prediction
async function getMlPrediction(features) {
  try {
    const { data } = await axios.post(`${ML_URL}/predict`, features, {
      timeout: 5000,
    });
    return data;
  } catch (error) {
    console.log("ML error:", error.message);
    return {
      predictions: {},
      risk_score: 0,
      primary_attack: "unknown",
      risk_level: "LOW",
    };
  }
}

// LLM Analysis
async function getLlmAnalysis(context) {
  try {
    const { data } = await axios.post(`${ML_URL}/llm`, context, {
      timeout: 15000,
    });
    return data;
  } catch (error) {
    console.log("LLM error:", error.message);
    return {
      explanation: "LLM unavailable",
      timeline: [],
      recommended_actions: [],
    };
  }
}

module.exports = { getMlPrediction, getLlmAnalysis };
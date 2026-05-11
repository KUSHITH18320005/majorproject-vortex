// Simple risk scoring logic

function calculateRisk(features) {
  let score = 0;

  if (features.sql_injection) score += 40;
  if (features.xss) score += 30;
  if (features.brute_force) score += 25;
  if (features.dos) score += 35;
  if (features.api_abuse) score += 20;
  if (features.port_scan) score += 25;
  if (features.session_hijack) score += 40;

  if (features.failed_logins_60s > 3) score += 20;

  return Math.min(score, 100); // max 100
}

function getRiskLevel(score) {
  if (score > 75) return "HIGH";
  if (score > 40) return "MEDIUM";
  return "LOW";
}

module.exports = { calculateRisk, getRiskLevel };
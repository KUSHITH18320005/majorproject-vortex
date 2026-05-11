// convert incoming event → model features
function buildFeatures(e) {
  return {
    requests: e.requestCount || e.requests || 0,
    failedLogins: e.failedAttempts || 0,
    payloadSize: (e.payload && e.payload.length) || e.payloadSize || 0,
    port: e.port || 80,
    endpointHits: e.endpointHits || 0,
    // encode riskLevel same way as training (example: LOW=0, MEDIUM=1, HIGH=2, CRITICAL=3)
    riskLevel:
      e.riskLevel === "CRITICAL" ? 3 :
      e.riskLevel === "HIGH" ? 2 :
      e.riskLevel === "MEDIUM" ? 1 : 0
  };
}

module.exports = { buildFeatures };
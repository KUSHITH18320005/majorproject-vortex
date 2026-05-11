const { lookupIP } = require("../utils/geoip");
const { checkReputation } = require("../utils/abuseipdb");

module.exports = async function enrichment(req, res, next) {
  // Step 1: Get real IP (handles localhost + proxies)
  let ip =
    req.headers["x-forwarded-for"] ||
    req.socket.remoteAddress ||
    "";

  // Clean IP format
  ip = ip.split(",")[0].trim();
  ip = ip.replace("::ffff:", ""); // fix IPv6 format
  if (ip === "::1") ip = "127.0.0.1";

  // Step 2: Attach to request
  req.clientIP = ip;

  // Step 3: Get GEO data (from MaxMind)
  req.geoData = lookupIP(ip);

  // Step 4: Get IP reputation (async)
  checkReputation(ip).then((rep) => {
    req.ipReputation = rep;
  });

  // Continue request
  next();
};

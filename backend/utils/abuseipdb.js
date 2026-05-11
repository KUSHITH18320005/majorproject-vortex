const axios = require("axios");

const cache = new Map(); // in-memory cache

async function checkReputation(ip) {
  // if already checked → return cached
  if (cache.has(ip)) return cache.get(ip);

  try {
    const response = await axios.get(
      "https://api.abuseipdb.com/api/v2/check",
      {
        params: {
          ipAddress: ip,
          maxAgeInDays: 90,
        },
        headers: {
          Key: process.env.ABUSEIPDB_KEY,
          Accept: "application/json",
        },
      }
    );

    const score = response.data?.data?.abuseConfidenceScore || 0;

    const result = { score };

    cache.set(ip, result); // store in cache

    return result;
  } catch (error) {
    console.log("AbuseIPDB error:", error.message);
    return { score: 0 };
  }
}

module.exports = { checkReputation };
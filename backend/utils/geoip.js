const maxmind = require('maxmind');
const path = require('path');

let cityLookup, asnLookup;

async function initGeoIP() {
  const dir = path.join(__dirname, '../geoip');

  cityLookup = await maxmind.open(path.join(dir, 'GeoLite2-City.mmdb'));
  asnLookup  = await maxmind.open(path.join(dir, 'GeoLite2-ASN.mmdb'));

  console.log("GeoIP loaded");
}

function lookupIP(ip) {
  try {
    const city = cityLookup?.get(ip);
    const asn  = asnLookup?.get(ip);

    return {
      country: city?.country?.names?.en || "Unknown",
      city: city?.city?.names?.en || "Unknown",
      lat: city?.location?.latitude || 0,
      lon: city?.location?.longitude || 0,
      isp: asn?.autonomous_system_organization || "",
      is_datacenter: false
    };
  } catch {
    return {
      country: "Unknown",
      city: "Unknown",
      lat: 0,
      lon: 0
    };
  }
}

module.exports = { initGeoIP, lookupIP };
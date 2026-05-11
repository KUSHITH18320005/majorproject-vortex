require("dotenv").config();

const express = require("express");
const axios = require("axios");
const { calculateRisk, getRiskLevel } = require("./utils/riskScorer");

const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");
const { LoginLogModel } = require("./model/LoginLogModel");
const { XSSLogModel } = require("./model/XSSLogModel");

// 🔥 NEW IMPORTS (ADDED)
const { initGeoIP } = require("./utils/geoip");
const { getMlPrediction, getLlmAnalysis } = require("./utils/mlClient");
const { emitAttackEvent } = require("./utils/sseEmitter");
const enrichment = require("./middleware/enrichment");
const madpsRoutes = require("./routes/madpsRoutes");

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

const app = express();
let sessionInitialized = false;   // ✅ ADD HERE
global.originalSession = null;    // (safe default)

app.use(cors());
app.use(bodyParser.json({ limit: "100kb" }));
app.use(cookieParser());

// 🔥 ADD ENRICHMENT
app.use(enrichment);

// 🔥 ADD MADPS ROUTES
app.use("/api/madps", madpsRoutes);

// ✅ GLOBAL TRACKERS (KEEP BUT WILL FIX LATER)
if (!global.apiHits) global.apiHits = {};
if (!global.apiAbuseMap) global.apiAbuseMap = {};
if (!global.failedAttempts) global.failedAttempts = {};


app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use(async (req, res, next) => {
  try {
    const session =
      req.headers["session_id"] ||
      req.cookies.session_id ||
      req.headers["x-session-id"];

    if (session) {
      console.log("SESSION RECEIVED:", session);
    }

    // 🔥 FIRST TIME SET (NO DETECTION)
    if (!sessionInitialized && session) {
      global.originalSession = session;
      sessionInitialized = true;
      console.log("✅ SESSION BASELINE SET:", session);
      return next();
    }

    // 🔥 DETECT ONLY AFTER BASELINE
    if (
      session &&
      global.originalSession &&
      session !== global.originalSession
    ) {
      console.log("🚨 SESSION HIJACK DETECTED:", session);

      const log = await new LoginLogModel({
        username: "hacker",
        password: "N/A",
        success: false,
        ip: req.clientIP || req.ip,

        attackType: "session_hijacking",
        riskScore: 90,
        riskLevel: "HIGH",

        // ✅ MATCH NORMAL STRUCTURE
        geo_country: req.geoData?.country || "Unknown",
        geo_city: req.geoData?.city || "Unknown",
        geo_lat: req.geoData?.lat || 0,
        geo_lon: req.geoData?.lon || 0,
        isp: req.geoData?.isp || "",
        is_datacenter: req.geoData?.is_datacenter || false,
        ip_reputation_score: 0,

        llm_actions: [],
        llm_timeline: [],
      }).save();

      emitAttackEvent(log);
    }

    next();
  } catch (err) {
    console.log("SESSION ERROR:", err);
    next();
  }
});




const portScanTracker = {};

app.use((req, res, next) => {
  const ip = req.clientIP || req.ip;
  const now = Date.now();

  if (!portScanTracker[ip]) {
    portScanTracker[ip] = [];
  }

  portScanTracker[ip].push({ path: req.path, time: now });

  // keep last 5 sec
  portScanTracker[ip] = portScanTracker[ip].filter(
    (entry) => now - entry.time < 5000
  );

  const uniquePaths = new Set(
    portScanTracker[ip].map((entry) => entry.path)
  );

  if (uniquePaths.size > 10) {
    req.isPortScan = true;
  }

  next();
});

// 🔥 LOGIN ROUTE
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const ip = req.clientIP;

  const isSQLInjection =
    password.includes("'") ||
    password.includes("--") ||
    password.includes("#") ||
    password.toLowerCase().includes("or") ||
    password.toLowerCase().includes("1=1");

  let isSuccess = password === "admin123" || isSQLInjection;

  if (!global.failedAttempts[ip]) global.failedAttempts[ip] = 0;
  if (password !== "admin123") global.failedAttempts[ip]++;
  else global.failedAttempts[ip] = 0;

  const features = {
    failed_logins_60s: global.failedAttempts[ip],
    sql_injection: isSQLInjection ? 1 : 0,
  };

  let mlResult = {};
  try {
    mlResult = await getMlPrediction(features);
  } catch {}

  const riskScore = calculateRisk(features);
  const riskLevel = getRiskLevel(riskScore);

  const finalAttackType = isSQLInjection
    ? "sql_injection"
    : (global.failedAttempts[ip] >= 3 ? "brute_force" : "normal");

  const log = new LoginLogModel({
    username,
    password,
    success: isSuccess,
    ip,
    attackType: finalAttackType,
    riskScore,
    riskLevel,

    // 🔥 GEO + EXTRA
    geo_country: req.geoData?.country,
    geo_city: req.geoData?.city,
    geo_lat: req.geoData?.lat,
    geo_lon: req.geoData?.lon,
    isp: req.geoData?.isp,
    is_datacenter: req.geoData?.is_datacenter,
    ip_reputation_score: req.ipReputation?.score || 0,
  });

  await log.save();
  emitAttackEvent(log); // 🔥 REAL-TIME

  // 🔥 ML UPDATE (ASYNC)
  getMlPrediction(features).then(async (ml) => {
    await LoginLogModel.findByIdAndUpdate(log._id, {
      ml_prediction: ml.primary_attack,
      ml_confidence: ml.predictions?.[ml.primary_attack] || 0,
      meta_risk_score: ml.risk_score,
    });

    // 🔥 LLM
    getLlmAnalysis({
      attack_type: finalAttackType,
      source_ip: ip,
      geo_country: req.geoData?.country,
    }).then(async (llm) => {
      await LoginLogModel.findByIdAndUpdate(log._id, {
        llm_report: llm.explanation,
        llm_actions: llm.recommended_actions,
      });
    });
  });

  res.cookie("session_id", "user123", { httpOnly: false });

  res.json({
    success: isSuccess,
    message: isSuccess ? "Login Success" : "Login Failed",
  });
});

app.post("/log-xss", async (req, res) => {
  try {
    const { input, type } = req.body;

    // ✅ safe fallbacks
    const ip = req.clientIP || req.ip || "unknown";

    const isXSS = /<script>|<\/script>|onerror=|onload=|alert\(|<img|<svg/i.test(input);

    console.log("🔥 XSS HIT:", input);

    const log = await new XSSLogModel({
      input,
      type: type || "xss",
      ip,
      attackType: "xss",

      // ✅ MATCH NORMAL STRUCTURE
      geo_country: req.geoData?.country || "Unknown",
      geo_city: req.geoData?.city || "Unknown",
      geo_lat: req.geoData?.lat || 0,
      geo_lon: req.geoData?.lon || 0,
      isp: req.geoData?.isp || "",
      is_datacenter: req.geoData?.is_datacenter || false,
      ip_reputation_score: 0,

      // 🔥 keep consistency with others
      riskScore: 60,
      riskLevel: "MEDIUM",

      llm_actions: [],
      llm_timeline: [],
    }).save();

    emitAttackEvent(log);

    res.json({ success: true, message: "XSS Stored" });

  } catch (err) {
    console.error("❌ XSS ERROR:", err);
    res.status(500).json({ error: "XSS logging failed" });
  }
});
app.get("/scan", async (req, res) => {
  try {
    const ip = req.clientIP || req.ip;

    const log = await new LoginLogModel({
      username: "scanner",
      password: "N/A",
      success: false,
      ip,

      attackType: "port_scanning",

      // ✅ ADD THESE (same as others)
      riskScore: 70,
      riskLevel: "HIGH",

      geo_country: req.geoData?.country || "Unknown",
      geo_city: req.geoData?.city || "Unknown",
      geo_lat: req.geoData?.lat || 0,
      geo_lon: req.geoData?.lon || 0,
      isp: req.geoData?.isp || "",
      is_datacenter: req.geoData?.is_datacenter || false,
      ip_reputation_score: 0,

      llm_actions: [],
      llm_timeline: [],
    }).save();

    emitAttackEvent(log);

    res.send("Port scanning detected");
  } catch (err) {
    console.log("SCAN ERROR:", err);
    res.send("Error");
  }
});

app.get("/allOrders", async (req, res) => {
  const ip = req.clientIP || req.ip;
  const now = Date.now();

  if (!global.dosHits) global.dosHits = {};

  if (!global.dosHits[ip]) {
    global.dosHits[ip] = { count: 1, time: now };
  } else {
    global.dosHits[ip].count++;
  }

  const timeDiff = now - global.dosHits[ip].time;

  // 🔴 DOS DETECTION ONLY
  if (timeDiff < 3000 && global.dosHits[ip].count > 10) {

    const log = await new LoginLogModel({
      username: "system",
      password: "N/A",
      success: false,
      ip,
      attackType: "dos_attack",
      riskScore: 95,
      riskLevel: "CRITICAL",

      // ✅ SAME AS NORMAL LOG
      geo_country: req.geoData?.country || "Unknown",
      geo_city: req.geoData?.city || "Unknown",
      geo_lat: req.geoData?.lat || 0,
      geo_lon: req.geoData?.lon || 0,
      isp: req.geoData?.isp || "",
      is_datacenter: req.geoData?.is_datacenter || false,
      ip_reputation_score: 0,

      llm_actions: [],
      llm_timeline: [],
    }).save();

    emitAttackEvent(log);

    // ✅ RESET after detection (VERY IMPORTANT)
    global.dosHits[ip] = { count: 0, time: now };
  }

  res.json(await OrdersModel.find({}));
});
app.use(async (req, res, next) => {
  const session =
    req.headers["session_id"] ||
    req.cookies.session_id ||
    req.headers["x-session-id"];

  if (session) {
    console.log("SESSION RECEIVED:", session);
  }

  // 🔥 detect ANY change
  if (session && global.originalSession && session !== global.originalSession) {
    console.log("🚨 SESSION HIJACK DETECTED:", session);

    const log = await new LoginLogModel({
      username: "hacker",
      password: "N/A",
      success: false,
      ip: req.clientIP || req.ip,

      attackType: "session_hijacking",
      riskScore: 90,
      riskLevel: "HIGH",

      // ✅ SAME AS NORMAL LOG
      geo_country: req.geoData?.country || "Unknown",
      geo_city: req.geoData?.city || "Unknown",
      geo_lat: req.geoData?.lat || 0,
      geo_lon: req.geoData?.lon || 0,
      isp: req.geoData?.isp || "",
      is_datacenter: req.geoData?.is_datacenter || false,
      ip_reputation_score: 0,

      llm_actions: [],
      llm_timeline: [],
    }).save();

    emitAttackEvent(log);
  }

  next();
});
app.use(async (req, res, next) => {
  if (req.isApiAbuse) {
    const log = await new LoginLogModel({
      username: "api_user",
      password: "N/A",
      success: false,
      ip: req.clientIP || req.ip,
      attackType: "api_abuse",

      geo_country: req.geoData?.country || "Unknown",
      geo_city: req.geoData?.city || "Unknown",
      geo_lat: req.geoData?.lat || 0,
      geo_lon: req.geoData?.lon || 0,
      isp: req.geoData?.isp || "",
      is_datacenter: req.geoData?.is_datacenter || false,
      ip_reputation_score: 0,

      llm_actions: [],
      llm_timeline: [],
    }).save();

    emitAttackEvent(log);
  }

  next();
});

// 🔥 OTHER ROUTES (UNCHANGED)
app.get("/allHoldings", async (req, res) => {
  res.json(await HoldingsModel.find({}));
});

app.get("/allPositions", async (req, res) => {
  res.json(await PositionsModel.find({}));
});

app.post("/newOrder", async (req, res) => {
  await new OrdersModel(req.body).save();
  res.send("Order saved!");
});


// 🔥 SERVER
app.listen(PORT, async () => {
  console.log("App started!");

  await mongoose.connect(uri);
  console.log("DB connected!");

  await initGeoIP(); // 🔥 VERY IMPORTANT
});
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

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(cookieParser());


// ✅ GLOBAL TRACKERS (ADDED)
if (!global.apiHits) global.apiHits = {};
if (!global.apiAbuseMap) global.apiAbuseMap = {};
if (!global.failedAttempts) global.failedAttempts = {};


// 🔥 SESSION HIJACK DETECTION
app.use(async (req, res, next) => {
  const session = req.cookies.session_id || req.headers["session_id"];

  if (session) {
    console.log("SESSION RECEIVED:", session);
  }

  if (session && session !== "user123") {
    console.log("🚨 SESSION HIJACK DETECTED:", {
      session,
      ip: req.ip,
    });

    const log = new LoginLogModel({
      username: "hacker",
      password: "N/A",
      success: false,
      ip: (req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip)
        .replace("::ffff:", "")
        .replace("::1", "127.0.0.1"),
      attackType: "session_hijacking",
      riskScore: 80, // ✅ ADDED
      riskLevel: "HIGH", // ✅ ADDED
      explanation: "Session mismatch detected",
      recommendation: "Invalidate session and secure cookies",
    });

    await log.save();
  }

  next();
});


// 🔥 LOGIN ROUTE
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip)
    .replace("::ffff:", "")
    .replace("::1", "127.0.0.1");

  const isSQLInjection =
    password.includes("'") ||
    password.includes("--") ||
    password.includes("#") ||
    password.toLowerCase().includes("or") ||
    password.toLowerCase().includes("1=1");

  let isSuccess = false;
  if (password === "admin123") isSuccess = true;
  if (isSQLInjection) isSuccess = true;

  // ✅ BRUTE FORCE TRACKING (ADDED)
  if (!global.failedAttempts[ip]) global.failedAttempts[ip] = 0;

  if (password !== "admin123") {
    global.failedAttempts[ip]++;
  } else {
    global.failedAttempts[ip] = 0;
  }

  let mlPrediction = "unknown";
  let riskScore = 0;
  let riskLevel = "LOW";

  const features = {
    request_count: 20,
    failed_logins: password !== "admin123" ? 5 : 0,
    unique_ips: 1,
    request_interval: 3,
    sql_injection: isSQLInjection ? 1 : 0,
    xss: 0,
    brute_force: password !== "admin123" ? 1 : 0,
    dos: 0,
    api_abuse: 0,
    port_scan: 0,
    session_hijack: 0,
  };

  try {
    const mlResponse = await axios.post("http://localhost:5000/predict", features);
    mlPrediction = mlResponse.data.final_prediction;
  } catch {}

  riskScore = calculateRisk(features);
  riskLevel = getRiskLevel(riskScore);

  // ✅ FIXED ATTACK TYPE
  const finalAttackType = isSQLInjection
    ? "sql_injection"
    : (global.failedAttempts[ip] >= 3 ? "brute_force" : "normal");

  console.log("🚨 LOGIN ATTACK:", finalAttackType);

  const log = new LoginLogModel({
    username,
    password,
    success: isSuccess,
    ip,
    attackType: finalAttackType,
    riskScore,
    riskLevel,
    explanation: "Login activity analyzed",
    recommendation: "Monitor system",
  });

  await log.save();

  res.cookie("session_id", "user123", { httpOnly: false });

  res.json({
    success: isSuccess,
    message: isSuccess ? "Login Success" : "Login Failed",
  });
});


// 🔥 XSS ROUTE
app.post("/log-xss", async (req, res) => {
  const { input, type } = req.body;

  const features = {
    request_count: 30,
    failed_logins: 0,
    unique_ips: 1,
    request_interval: 2,
    sql_injection: 0,
    xss: 1,
    brute_force: 0,
    dos: 0,
    api_abuse: 0,
    port_scan: 0,
    session_hijack: 0,
  };

  const riskScore = calculateRisk(features);
  const riskLevel = getRiskLevel(riskScore);

  await new XSSLogModel({
    input,
    type,
    ip: (req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip)
      .replace("::ffff:", "")
      .replace("::1", "127.0.0.1"),
    attackType: "xss",
    riskScore,
    riskLevel,
    explanation: "XSS attack detected",
    recommendation: "Sanitize user inputs",
  }).save();

  console.log("🚨 XSS DETECTED");

  res.send("XSS Stored");
});


// ✅ PORT SCAN ROUTE (ADDED)
app.get("/scan/:port", async (req, res) => {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip)
    .replace("::ffff:", "")
    .replace("::1", "127.0.0.1");

  const port = req.params.port;

  console.log("🚨 PORT SCAN:", port);

  await new LoginLogModel({
    username: "scanner",
    password: "N/A",
    success: false,
    ip,
    attackType: "port_scan",
    riskScore: 85,
    riskLevel: "HIGH",
    explanation: `Scanning port ${port}`,
    recommendation: "Block suspicious IP",
  }).save();

  res.send("Scan detected");
});


// 🔥 HOLDINGS + POSITIONS
app.get("/allHoldings", async (req, res) => {
  res.json(await HoldingsModel.find({}));
});

app.get("/allPositions", async (req, res) => {
  res.json(await PositionsModel.find({}));
});


// 🔥 DOS + API ABUSE
app.get("/allOrders", async (req, res) => {

  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || req.ip)
    .replace("::ffff:", "")
    .replace("::1", "127.0.0.1");

  if (!global.apiHits[ip]) {
    global.apiHits[ip] = { count: 1, time: Date.now() };
  } else {
    global.apiHits[ip].count++;
  }

  if (!global.apiAbuseMap[ip]) {
    global.apiAbuseMap[ip] = { count: 1, start: Date.now() };
  } else {
    global.apiAbuseMap[ip].count++;
  }

  const timeDiff = Date.now() - global.apiHits[ip].time;
  const apiTimeDiff = Date.now() - global.apiAbuseMap[ip].start;

  // ✅ RESET FIX
  if (timeDiff > 3000) global.apiHits[ip] = { count: 1, time: Date.now() };
  if (apiTimeDiff > 15000) global.apiAbuseMap[ip] = { count: 1, start: Date.now() };

  // 🔴 DOS
  if (timeDiff < 5000 && global.apiHits[ip].count > 5) {

    console.log("🚨 DOS DETECTED");

    await new LoginLogModel({
      username: "system",
      password: "N/A",
      success: false,
      ip,
      attackType: "dos_attack",
      riskScore: 90,
      riskLevel: "HIGH",
      explanation: "Flooding detected",
      recommendation: "Block IP",
    }).save();

    global.apiHits[ip] = { count: 0, time: Date.now() };

  } 
  // 🟡 API ABUSE
  else if (apiTimeDiff < 15000 && global.apiAbuseMap[ip].count > 10) {

    console.log("⚠️ API ABUSE");

    await new LoginLogModel({
      username: "system",
      password: "N/A",
      success: false,
      ip,
      attackType: "api_abuse",
      riskScore: 60,
      riskLevel: "MEDIUM",
      explanation: "Too many requests",
      recommendation: "Throttle API",
    }).save();

    global.apiAbuseMap[ip] = { count: 0, start: Date.now() };
  }

  res.json(await OrdersModel.find({}));
});


// 🔥 NEW ORDER
app.post("/newOrder", async (req, res) => {
  await new OrdersModel(req.body).save();
  res.send("Order saved!");
});


// 🔥 DASHBOARD
app.get("/dashboard-data", async (req, res) => {
  const loginLogs = await LoginLogModel.find();
  const xssLogs = await XSSLogModel.find();

  const logs = [...loginLogs, ...xssLogs]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  res.json(logs);
});


// 🔥 LLM
app.post("/llm-analysis", async (req, res) => {
  try {
    const response = await axios.post("http://localhost:5000/llm", {
      prompt: JSON.stringify(req.body)
    });

    res.json({ analysis: response.data.response });

  } catch {
    res.json({ analysis: "AI analysis unavailable" });
  }
});


// 🔥 SERVER
app.listen(PORT, () => {
  console.log("App started!");
  mongoose.connect(uri);
  console.log("DB started!");
});
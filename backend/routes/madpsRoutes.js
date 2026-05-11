const express = require("express");
const router = express.Router();

const { OrgModel } = require("../model/OrgModel");
const { LoginLogModel } = require("../model/LoginLogModel");
const { XSSLogModel } = require("../model/XSSLogModel");

const { addSSEClient, removeSSEClient } = require("../utils/sseEmitter");

/* =========================
   API KEY VALIDATION
========================= */
async function validateKey(req, res, next) {
  const key = req.headers["x-api-key"] || req.query.apiKey;

  if (!key) {
    return res.status(401).json({ error: "API key required" });
  }

  const org = await OrgModel.findOne({
    api_key: key,
    is_active: true,
  });

  if (!org) {
    return res.status(403).json({ error: "Invalid API key" });
  }

  req.org = org;
  next();
}

/* =========================
   REGISTER ORG
========================= */
router.post("/register", async (req, res) => {
  const { org_name, email } = req.body;

  if (!org_name || !email) {
    return res
      .status(400)
      .json({ error: "org_name and email required" });
  }

  try {
    const org = await new OrgModel({ org_name, email }).save();

    res.json({
      api_key: org.api_key,
      webhook_secret: org.webhook_secret,
      org_id: org._id,
    });
  } catch (err) {
    res.status(500).json({ error: "Registration failed" });
  }
});

/* =========================
   GET EVENTS
========================= */
router.get("/events", validateKey, async (req, res) => {
  const { page = 1, limit = 50 } = req.query;

  const loginLogs = await LoginLogModel.find()
    .sort({ createdAt: -1 })
    .limit(Number(limit));

  const xssLogs = await XSSLogModel.find()
    .sort({ createdAt: -1 })
    .limit(Number(limit));

  const events = [...loginLogs, ...xssLogs].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  res.json({
    events,
    total: events.length,
    page: Number(page),
  });
});

/* =========================
   SSE STREAM
========================= */
router.get("/stream", validateKey, (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  const org_id = req.org._id.toString();

  addSSEClient(org_id, res);

  // keep alive
  const interval = setInterval(() => {
    try {
      res.write(": ping\n\n");
    } catch {}
  }, 30000);

  req.on("close", () => {
    clearInterval(interval);
    removeSSEClient(org_id, res);
  });
});

/* =========================
   STATS
========================= */
router.get("/stats", validateKey, async (req, res) => {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const logs = await LoginLogModel.find({
    createdAt: { $gte: since },
  });

  const byType = {};
  logs.forEach((l) => {
    byType[l.attackType] = (byType[l.attackType] || 0) + 1;
  });

  res.json({
    total_attacks_today: logs.length,
    attacks_by_type: byType,
  });
});

module.exports = router;
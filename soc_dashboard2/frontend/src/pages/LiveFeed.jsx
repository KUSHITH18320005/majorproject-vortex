import { useSocket } from "../hooks/useSocket";
import GeminiPanel from "../components/GeminiPanel";

import AttackDonut from "../components/AttackDonut";
import WorldMap from "../components/WorldMap";

export default function LiveFeed() {

  // ✅ FIX: default empty array to avoid crash
  const { events = [] } = useSocket();

  const latest = events.length > 0 ? events[0] : null;

  const dos = events.filter(e => e.attackType === "dos_attack").length;
  const xss = events.filter(e => e.attackType === "xss").length;
  const brute = events.filter(e => e.attackType === "brute_force").length;

  return (
    <div className="bg-bg min-h-screen text-white p-6">

      {/* HEADER */}
      <h1 className="text-xl font-bold mb-4 text-center">
        🛡 Enterprise SOC & AI Threat Intelligence
      </h1>

      <div className="grid grid-cols-3 gap-6">

        {/* 🔴 LEFT PANEL */}
        <div className="space-y-6">

          {/* THREAT BAR */}
          <div className="bg-card shadow-glow border border-border rounded-xl p-4">
            <h3 className="text-sm mb-2">🚨 SYSTEM THREAT LEVEL</h3>

            <div className="w-full bg-gray-800 h-3 rounded">
              {/* ✅ FLASH ADDED */}
              <div className="bg-red-500 h-3 rounded w-4/5 animate-flash"></div>
            </div>

            <p className="text-red-400 mt-2">HIGH ALERT</p>
          </div>

          {/* ✅ REAL DONUT */}
          <AttackDonut events={events} />

        </div>

        {/* 🟡 CENTER PANEL */}
        <div className="space-y-6">

          <div className="bg-card shadow-glow border border-border rounded-xl p-4">
            <h3>📡 LIVE NETWORK LOGS</h3>

            <table width="100%">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>IP</th>
                  <th>Type</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {events.slice(0, 10).map((e, i) => (
                  <tr
                    key={i}
                    className={
                      e.riskLevel === "CRITICAL"
                        ? "bg-red-900 animate-flash"
                        : e.riskLevel === "HIGH"
                        ? "bg-orange-900 animate-pulse"
                        : ""
                    }
                  >
                    <td>{new Date(e.createdAt).toLocaleTimeString()}</td>
                    <td>{e.ip}</td>
                    <td>{e.attackType}</td>
                    <td style={{ color: getColor(e.riskLevel) }}>
                      {e.riskLevel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* CLI */}
            <div className="bg-black mt-3 p-2 h-36 overflow-auto text-xs text-green-400 font-mono">
              {events.slice(0, 10).map((e, i) => (
                <div
                  key={i}
                  className={
                    e.riskLevel === "CRITICAL"
                      ? "text-red-500 animate-flash"
                      : "text-green-400"
                  }
                >
                  &gt; ALERT: {e.attackType} from {e.ip}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* 🟣 RIGHT PANEL */}
        <div className="space-y-6">

          <GeminiPanel latest={latest} />

          <div className="bg-card shadow-glow border border-border rounded-xl p-4">
            <h3 className="text-purple-400 mb-2">💬 ASK AI</h3>
            <div className="bg-black p-3 rounded text-xs">
              Hello Operator. Ask anything...
            </div>
          </div>

          {/* 🌍 WORLD MAP */}
          <WorldMap />

        </div>

      </div>
    </div>
  );
}

function getColor(level) {
  if (level === "CRITICAL") return "red";
  if (level === "HIGH") return "orange";
  return "lime";
} 
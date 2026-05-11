import { useSocket } from "./hooks/useSocket";

function App() {
  const { events, connected } = useSocket();

  const attackCounts = {
    dos_attack: events.filter(e => e.attackType === "dos_attack").length,
    xss: events.filter(e => e.attackType === "xss").length,
    brute_force: events.filter(e => e.attackType === "brute_force").length,
  };

  return (
    <div className="bg-bg min-h-screen text-white p-6">

      {/* HEADER */}
      <h1 className="text-2xl font-bold mb-6 text-center">
        🛡 Enterprise SOC & AI Threat Intelligence
      </h1>

      <div className="grid grid-cols-3 gap-6">

        {/* LEFT COLUMN */}
        <div className="space-y-6">

          {/* THREAT LEVEL */}
          <div className="bg-card p-4 rounded-xl border border-border">
            <h2 className="text-sm mb-2">🚨 SYSTEM THREAT LEVEL</h2>
            <div className="w-full bg-gray-800 h-3 rounded">
              <div className="bg-red-500 h-3 rounded w-4/5"></div>
            </div>
            <p className="text-red-400 mt-2">HIGH ALERT</p>
          </div>

          {/* ATTACK PIE (FAKE VISUAL) */}
          <div className="bg-card p-4 rounded-xl border border-border">
            <h2 className="text-sm mb-4">📊 ATTACK VECTORS</h2>

            <div className="flex justify-center">
              <div className="w-40 h-40 rounded-full border-8 border-purple-500 border-t-red-500 border-r-yellow-400 border-b-green-400"></div>
            </div>

            <div className="text-xs mt-4 space-y-1">
              <p>🔴 DoS: {attackCounts.dos_attack}</p>
              <p>🟢 Brute: {attackCounts.brute_force}</p>
              <p>🔵 XSS: {attackCounts.xss}</p>
            </div>
          </div>

          {/* TRAFFIC GRAPH (STATIC LOOK) */}
          <div className="bg-card p-4 rounded-xl border border-border">
            <h2 className="text-sm mb-2">📈 NETWORK TRAFFIC</h2>
            <div className="h-24 bg-black rounded flex items-end gap-1 p-1">
              {[10,30,20,50,40,60,30,20,40].map((h,i)=>(
                <div key={i} className="bg-cyan-400 w-2" style={{height:h}}></div>
              ))}
            </div>
          </div>

        </div>

        {/* CENTER COLUMN */}
        <div className="space-y-6">

          {/* LIVE LOGS */}
          <div className="bg-card p-4 rounded-xl border border-border">
            <h2 className="text-sm mb-3">📜 LIVE NETWORK LOGS</h2>

            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-400">
                  <th>Time</th>
                  <th>IP</th>
                  <th>Type</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {events.slice(0,10).map((e,i)=>(
                  <tr key={i} className="text-center">
                    <td>{new Date(e.createdAt).toLocaleTimeString()}</td>
                    <td>{e.ip}</td>
                    <td>{e.attackType}</td>
                    <td className={
                      e.riskLevel === "CRITICAL"
                        ? "text-red-500"
                        : "text-green-400"
                    }>
                      {e.riskLevel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* CLI STREAM */}
          <div className="bg-card p-4 rounded-xl border border-border">
            <h2 className="text-sm mb-2">💻 CLI STREAM</h2>

            <div className="bg-black text-green-400 text-xs h-40 overflow-auto p-2 font-mono">
              {events.slice(0,10).map((e,i)=>(
                <p key={i}>
                  {">"} ALERT: {e.attackType} from {e.ip}
                </p>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">

          {/* AI PANEL */}
          <div className="bg-card p-4 rounded-xl border border-border">
            <h2 className="text-sm mb-2 text-purple-400">
              🤖 AI AUTOMATED ANALYSIS
            </h2>

            <div className="bg-black p-3 rounded text-xs text-gray-300 h-32">
              {connected
                ? "AI analyzing live threats..."
                : "Error: Cannot connect to AI"}
            </div>
          </div>

          {/* CHAT */}
          <div className="bg-card p-4 rounded-xl border border-border">
            <h2 className="text-sm mb-2">💬 ASK AI (CYBER OPS)</h2>

            <div className="bg-purple-900 p-3 rounded text-xs">
              Hello Operator. Ask any cybersecurity question.
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

export default App;
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
import { useSocket } from "../hooks/useSocket";

export default function Stats() {
  const { events } = useSocket();

  const attackCounts = {};
  events.forEach(e => {
    attackCounts[e.attackType] = (attackCounts[e.attackType] || 0) + 1;
  });

  const data = Object.keys(attackCounts).map(k => ({
    name: k,
    value: attackCounts[k]
  }));

  const COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7"];

  return (
    <div>

      {/* 🚨 THREAT LEVEL */}
      <div style={card}>
        <h3>🚨 SYSTEM THREAT LEVEL</h3>
        <div style={{ height: "10px", background: "#333", borderRadius: "5px" }}>
          <div style={{ width: "90%", background: "red", height: "100%" }}></div>
        </div>
        <h2 style={{ color: "red" }}>HIGH ALERT</h2>
      </div>

      {/* 📊 PIE */}
      <div style={card}>
        <h3>📊 ATTACK VECTORS</h3>
        <PieChart width={250} height={250}>
          <Pie data={data} dataKey="value">
            {data.map((entry, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </div>

      {/* 📈 LINE */}
      <div style={card}>
        <h3>📈 NETWORK TRAFFIC</h3>
        <LineChart width={250} height={200} data={events.slice(0, 10)}>
          <XAxis dataKey="createdAt" hide />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="riskScore" stroke="#00f5d4" />
        </LineChart>
      </div>

    </div>
  );
}

const card = {
  background: "#0f172a",
  padding: "15px",
  marginBottom: "20px",
  borderRadius: "10px"
};
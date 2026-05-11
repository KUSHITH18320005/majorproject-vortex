import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7"];

export default function AttackDonut({ events }) {
  const map = {};
  events.forEach(e => {
    map[e.attackType] = (map[e.attackType] || 0) + 1;
  });

  const data = Object.keys(map).map(k => ({
    name: k,
    value: map[k],
  }));

  return (
    <div className="bg-card shadow-glow border border-border rounded-xl p-4 h-[300px]">

      <h2 className="text-sm mb-4">📊 ATTACK VECTORS</h2>

      <div className="h-[240px]">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" outerRadius={80}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
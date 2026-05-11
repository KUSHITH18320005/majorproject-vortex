import { useEffect, useState } from "react";
import axios from "axios";

export default function GeminiPanel({ latest }) {
  const [text, setText] = useState("Waiting for attack...");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!latest) return;

    setLoading(true);

    axios
      .post("http://localhost:5000/llm", {
        attack_type: latest.attackType,
        ip: latest.ip,
        risk: latest.riskLevel,
      })
      .then((res) => {
        setText(res.data.explanation || "No analysis available");
      })
      .catch((err) => {
        console.error(err);
        setText("❌ Error: Cannot connect to AI");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [latest]);

  return (
    <div className="bg-card shadow-glow border border-border rounded-xl p-4">
      <h2 className="text-purple-400 mb-2 font-semibold">
        🤖 GEMINI AUTOMATED ANALYSIS
      </h2>

      <div className="bg-black p-3 rounded text-xs h-32 overflow-auto text-white">
        {loading ? (
          <p className="text-yellow-400 animate-pulse">
            AI analyzing threat...
          </p>
        ) : (
          <p>{text}</p>
        )}
      </div>
    </div>
  );
}
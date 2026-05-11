import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:4000";

export function useSocket() {
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket"] });

    socket.on("connect", () => {
      console.log("🟢 connected");
      setConnected(true);
    });

    socket.on("disconnect", () => setConnected(false));

    socket.on("attack_event", (data) => {
      console.log("🔥 EVENT:", data);
      setEvents((prev) => [data, ...prev].slice(0, 200));
    });

    return () => socket.disconnect();
  }, []);

  return { events, connected };
}
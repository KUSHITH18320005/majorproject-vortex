import { MapContainer, TileLayer, CircleMarker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useSocket } from "../hooks/useSocket";

export default function WorldMap() {
  const { events = [] } = useSocket();

  const TARGET = [19.0760, 72.8777]; // Mumbai

  return (
    <div className="bg-card shadow-glow border border-border rounded-xl p-4 h-[300px] relative overflow-hidden">

      <h3 className="mb-2">🌍 GLOBAL ATTACK MAP</h3>

      {/* 🛰 RADAR OVERLAY */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-48 h-48 border-2 border-green-500 rounded-full opacity-20"></div>

        <div className="absolute w-48 h-48 rounded-full border border-green-400 opacity-30"></div>

        {/* 🔄 ROTATING SWEEP */}
        <div className="absolute w-48 h-48 rounded-full border-t-4 border-green-400 animate-spin-slow opacity-40"></div>
      </div>

      <MapContainer
        center={[20, 0]}
        zoom={2}
        className="h-[240px] w-full rounded-xl z-10"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {events.slice(0, 20).map((e, i) => {
          const from = [e.geo_lat || 0, e.geo_lon || 0];

          return (
            <>

              {/* POINT */}
              <CircleMarker
                key={"point-" + i}
                center={from}
                radius={6}
                pathOptions={{ color: "red" }}
              >
                <Popup>
                  {e.attackType} <br /> {e.geo_country}
                </Popup>
              </CircleMarker>

              {/* ATTACK LINE */}
              <Polyline
                key={"line-" + i}
                positions={[from, TARGET]}
                pathOptions={{
                  color:
                    e.riskLevel === "CRITICAL"
                      ? "red"
                      : e.riskLevel === "HIGH"
                      ? "orange"
                      : "green",
                  weight: 2,
                  dashArray: "5,10",
                  className: "animate-line"
                }}
              />

            </>
          );
        })}
      </MapContainer>

    </div>
  );
}
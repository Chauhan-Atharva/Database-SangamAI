"use client";
import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Layers, Maximize2, Map as MapIcon } from "lucide-react";

export default function ThreatHeatmap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [lng] = useState(78.9629); // Center of India
  const [lat] = useState(20.5937);
  const [zoom] = useState(4);

  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: "https://demotiles.maplibre.org/style.json", // Replace with high-end dark style
      center: [lng, lat],
      zoom: zoom,
    });

    map.current.addControl(new maplibregl.NavigationControl(), "top-right");

    return () => {
      map.current?.remove();
    };
  }, [lng, lat, zoom]);

  return (
    <div className="relative w-full h-[600px] glass rounded-3xl overflow-hidden border border-white/10">
      <div ref={mapContainer} className="absolute inset-0" />
      
      {/* Controls Overlay */}
      <div className="absolute top-6 left-6 flex flex-col gap-3 z-10">
        <div className="glass p-2 rounded-xl border border-white/10 flex flex-col gap-1">
          <button className="p-2 hover:bg-white/10 rounded-lg text-white transition-colors">
            <Layers className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-white/10 rounded-lg text-white transition-colors">
            <MapIcon className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-white/10 rounded-lg text-white transition-colors">
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Legend Overlay */}
      <div className="absolute bottom-6 left-6 z-10">
        <div className="glass p-4 rounded-2xl border border-white/10 min-w-[200px]">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Threat Density</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-bold">
              <span>Low Risk</span>
              <span>High Risk</span>
            </div>
            <div className="h-2 w-full rounded-full bg-gradient-to-r from-emerald-500 via-accent-saffron to-rose-500" />
            <div className="flex justify-between mt-1">
              {[0, 25, 50, 75, 100].map(val => (
                <span key={val} className="text-[10px] text-slate-500">{val}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Info Overlay */}
      <div className="absolute top-6 right-16 z-10">
        <div className="glass px-4 py-2 rounded-full border border-white/10 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Live Geospatial Feed Active</span>
        </div>
      </div>
    </div>
  );
}

"use client";
import ThreatHeatmap from "@/components/intelligence/ThreatHeatmap";
import { Map as MapIcon, Filter, Download, Info } from "lucide-react";

export default function HeatmapPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-accent-saffron/20 rounded-2xl text-accent-saffron">
            <MapIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Predictive Heatmap</h1>
            <p className="text-slate-400">Visualizing 30-day regional threat forecasts across India.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 glass rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-colors">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary-dark transition-colors shadow-lg shadow-primary/20">
            <Download className="w-4 h-4" /> Export Geospatial Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3">
          <ThreatHeatmap />
        </div>
        
        <div className="space-y-6">
          <div className="glass p-6 rounded-3xl border border-white/10">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Top Risk Sectors</h3>
            <div className="space-y-4">
              {[
                { name: "Border North-West", score: 88, trend: "+12%" },
                { name: "Coastal Sector 4", score: 72, trend: "-4%" },
                { name: "Metropolitan Central", score: 65, trend: "+2%" },
                { name: "Industrial Zone B", score: 58, trend: "0%" }
              ].map((sector, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 hover:bg-white/5 rounded-xl transition-colors">
                  <div>
                    <p className="text-xs font-bold">{sector.name}</p>
                    <p className="text-[10px] text-slate-500">Risk Score: {sector.score}</p>
                  </div>
                  <span className={`text-[10px] font-bold ${sector.trend.startsWith("+") ? "text-rose-500" : "text-emerald-500"}`}>
                    {sector.trend}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass p-6 rounded-3xl border border-white/10 bg-accent-saffron/5 border-accent-saffron/10">
            <div className="flex items-center gap-2 mb-3 text-accent-saffron">
              <Info className="w-4 h-4" />
              <h3 className="text-xs font-bold uppercase tracking-wider">Analyst Note</h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              The high density in <span className="font-bold text-white uppercase">Border North-West</span> is primarily driven by recent telemetry anomalies and increased cross-sector communication volume.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

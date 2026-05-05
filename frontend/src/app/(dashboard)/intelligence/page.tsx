"use client";
import MetricCard from "@/components/shared/MetricCard";
import { 
  ShieldAlert, 
  Activity, 
  Search, 
  TrendingUp,
  BrainCircuit,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";

export default function IntelligenceOverview() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Intelligence Fusion Center</h1>
        <p className="text-slate-400 mt-2">Sovereign-grade threat assessment and predictive modeling across all sectors.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Active Threats" 
          value="12" 
          change={-5} 
          trend="down" 
          icon={ShieldAlert}
          color="saffron"
        />
        <MetricCard 
          title="Anomaly Index" 
          value="0.12" 
          change={12} 
          trend="up" 
          icon={Activity}
          color="blue"
        />
        <MetricCard 
          title="Entities Monitored" 
          value="1,42,890" 
          icon={Search}
          color="blue"
        />
        <MetricCard 
          title="Predictive Confidence" 
          value="94.2%" 
          change={2} 
          trend="up" 
          icon={TrendingUp}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass p-8 rounded-3xl border border-white/10 flex flex-col justify-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <BrainCircuit className="w-64 h-64" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent-saffron/10 text-accent-saffron rounded-full text-xs font-bold uppercase tracking-widest">
              <Zap className="w-3 h-3" /> AI Insight
            </div>
            <h2 className="text-4xl font-bold leading-tight max-w-lg">
              Potential anomaly detected in Border North-East sector.
            </h2>
            <p className="text-slate-400 text-lg max-w-md">
              Cross-sector correlation suggests a 78% probability of a narrative-shift event within the next 48 hours.
            </p>
            <button className="bg-primary hover:bg-primary-dark text-white px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105 shadow-lg shadow-primary/20">
              Run Quantum Kernel Analysis
            </button>
          </div>
        </div>

        <div className="glass p-8 rounded-3xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold">Recent Critical Alerts</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 p-4 hover:bg-white/5 rounded-2xl transition-all border border-transparent hover:border-white/10">
                <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5 text-rose-500" />
                </div>
                <div>
                  <p className="text-sm font-bold">Financial Anomaly</p>
                  <p className="text-xs text-slate-500 mt-0.5">Sudden outflow of ₹12Cr in Sector 42 Shell Entity.</p>
                  <p className="text-[10px] text-slate-600 mt-2 uppercase font-bold tracking-wider">12 Minutes Ago</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full py-3 text-sm text-slate-400 hover:text-white border border-white/5 hover:border-white/20 rounded-xl transition-all">
            View All Alerts
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";
import { Search, Bell, User, Settings as SettingsIcon } from "lucide-react";

export default function Navbar() {
  return (
    <header className="h-16 border-b border-white/5 bg-background/50 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search intelligence database, regions, or entities..."
            className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 px-4 py-1.5 bg-white/5 rounded-full border border-white/10">
          <div className="flex -space-x-2">
            <div className="w-6 h-6 rounded-full bg-accent-saffron border-2 border-slate-900" />
            <div className="w-6 h-6 rounded-full bg-accent-green border-2 border-slate-900" />
          </div>
          <span className="text-xs font-medium text-slate-300">Live Network Active</span>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors relative">
            <Bell className="w-5 h-5 text-slate-400" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-accent-saffron rounded-full border border-slate-900" />
          </button>
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <SettingsIcon className="w-5 h-5 text-slate-400" />
          </button>
          <div className="h-6 w-px bg-white/10 mx-2" />
          <button className="flex items-center gap-3 pl-2 pr-1 py-1 hover:bg-white/5 rounded-full transition-colors">
            <div className="text-right">
              <p className="text-xs font-bold text-white">Sh. Vinod Pandey</p>
              <p className="text-[10px] text-slate-500 uppercase">Administrator</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center border border-white/10">
              <User className="w-4 h-4 text-white" />
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Share2, 
  MessageSquare, 
  AlertCircle, 
  Clock, 
  Zap,
  ShieldCheck,
  FileText,
  Users,
  BarChart3
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { group: "Intelligence", items: [
    { name: "Overview", icon: LayoutDashboard, href: "/intelligence" },
    { name: "Heatmap", icon: MapIcon, href: "/intelligence/heatmap" },
    { name: "Knowledge Graph", icon: Share2, href: "/intelligence/graph" },
    { name: "Analyst Copilot", icon: MessageSquare, href: "/intelligence/rag" },
    { name: "Alert Feed", icon: AlertCircle, href: "/intelligence/alerts" },
    { name: "Event Timeline", icon: Clock, href: "/intelligence/timeline" },
    { name: "Quantum Turbo", icon: Zap, href: "/intelligence/quantum" },
  ]},
  { group: "Governance", items: [
    { name: "Overview", icon: BarChart3, href: "/governance" },
    { name: "Complaints", icon: FileText, href: "/governance/complaints" },
    { name: "Worker Sync", icon: Users, href: "/governance/workers" },
  ]}
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 glass-dark h-screen sticky top-0 border-r border-white/5 flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent-saffron rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-accent-saffron/20">
            B
          </div>
          <span className="font-bold text-xl tracking-tight">BharatSangam</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-8 overflow-y-auto">
        {navItems.map((group) => (
          <div key={group.group}>
            <h3 className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
              {group.group}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                      isActive 
                        ? "bg-primary/40 text-white shadow-inner border border-white/10" 
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <item.icon className={cn(
                      "w-5 h-5 transition-colors",
                      isActive ? "text-accent-saffron" : "group-hover:text-white"
                    )} />
                    <span className="text-sm font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="p-4 bg-accent-saffron/10 rounded-xl border border-accent-saffron/20">
          <div className="flex items-center gap-2 text-accent-saffron mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-xs font-bold uppercase">Sovereign Tier 4</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed">
            Full access to classified intelligence layers and simulation engines.
          </p>
        </div>
      </div>
    </aside>
  );
}

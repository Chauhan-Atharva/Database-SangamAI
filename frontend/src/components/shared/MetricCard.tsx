import { LucideIcon } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  color?: "saffron" | "green" | "blue";
}

export default function MetricCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  trend,
  color = "blue"
}: MetricCardProps) {
  return (
    <div className="glass p-6 rounded-2xl border border-white/10 hover:border-white/20 transition-all group">
      <div className="flex items-center justify-between mb-4">
        <div className={cn(
          "p-3 rounded-xl",
          color === "saffron" && "bg-accent-saffron/10 text-accent-saffron",
          color === "green" && "bg-accent-green/10 text-accent-green",
          color === "blue" && "bg-primary/20 text-primary-light"
        )}>
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <div className={cn(
            "text-xs font-bold px-2 py-1 rounded-full",
            trend === "up" && change! > 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500",
            trend === "neutral" && "bg-slate-500/10 text-slate-500"
          )}>
            {change! > 0 ? "+" : ""}{change}%
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-sm font-medium text-slate-400 group-hover:text-slate-300 transition-colors">
          {title}
        </h3>
        <p className="text-3xl font-bold tracking-tight">
          {value}
        </p>
      </div>

      <div className="mt-4 w-full h-1 bg-white/5 rounded-full overflow-hidden">
        <div className={cn(
          "h-full rounded-full transition-all duration-500",
          color === "saffron" && "bg-accent-saffron",
          color === "green" && "bg-accent-green",
          color === "blue" && "bg-primary"
        )} style={{ width: '65%' }} />
      </div>
    </div>
  );
}

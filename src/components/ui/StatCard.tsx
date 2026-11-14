import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  subtext?: string;
  accentColor?: "pitch" | "cyan" | "amber" | "rose";
  className?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  subtext,
  accentColor = "pitch",
  className,
}: StatCardProps) {
  const colorMap = {
    pitch: {
      borderHover: "hover:border-pitch/40",
      glow: "group-hover:bg-pitch/15",
      iconBg: "bg-pitch/15 border-pitch/30 text-pitch",
      textColor: "text-white group-hover:text-pitch",
    },
    cyan: {
      borderHover: "hover:border-electric-cyan/40",
      glow: "group-hover:bg-electric-cyan/15",
      iconBg: "bg-electric-cyan/15 border-electric-cyan/30 text-electric-cyan",
      textColor: "text-white group-hover:text-electric-cyan",
    },
    amber: {
      borderHover: "hover:border-amber-400/40",
      glow: "group-hover:bg-amber-400/15",
      iconBg: "bg-amber-400/15 border-amber-400/30 text-amber-400",
      textColor: "text-white group-hover:text-amber-400",
    },
    rose: {
      borderHover: "hover:border-rose-400/40",
      glow: "group-hover:bg-rose-400/15",
      iconBg: "bg-rose-400/15 border-rose-400/30 text-rose-400",
      textColor: "text-white group-hover:text-rose-400",
    },
  }[accentColor];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-3xl bg-surface/80 border border-white/[0.08] p-5 sm:p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl",
        colorMap.borderHover,
        className
      )}
    >
      {/* Background ambient light */}
      <div
        className={cn(
          "absolute -top-12 -right-12 h-28 w-28 rounded-full blur-3xl transition-colors opacity-40",
          colorMap.glow
        )}
      />

      <div className="flex items-center justify-between relative z-10">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-2xl border shadow-inner transition-transform group-hover:scale-110",
            colorMap.iconBg
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 relative z-10">
        <div
          className={cn(
            "text-3xl sm:text-4xl font-black tracking-tight font-display transition-colors",
            colorMap.textColor
          )}
        >
          {value}
        </div>
        {subtext && (
          <p className="mt-1 text-xs text-slate-400 font-medium">{subtext}</p>
        )}
      </div>
    </div>
  );
}

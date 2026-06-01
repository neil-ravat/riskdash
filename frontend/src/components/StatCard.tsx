/**
 * StatCard.tsx — KPI stat card widget.
 *
 * Follows the dashboard-patterns SKILL.md StatCard pattern with
 * Lucide icons for trend indicators.
 */

import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  icon?: LucideIcon;
  accentColor?: string;
}

export function StatCard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  accentColor = "var(--color-accent-blue)",
}: StatCardProps) {
  return (
    <div
      className="glass-card p-6 relative overflow-hidden group min-w-0"
      style={{ "--accent": accentColor } as React.CSSProperties}
    >
      {/* Accent glow on top */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] opacity-60 group-hover:opacity-100 transition-opacity"
        style={{ background: accentColor }}
      />

      <div className="flex items-start justify-between mb-3 gap-4">
        <p
          className="text-sm font-medium tracking-wide uppercase truncate"
          style={{ color: "var(--color-text-muted)", letterSpacing: "0.05em" }}
        >
          {title}
        </p>
        {Icon && (
          <div
            className="p-2 rounded-lg shrink-0"
            style={{
              backgroundColor: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
              color: accentColor,
            }}
          >
            <Icon size={18} strokeWidth={2} />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-3">
        <p
          className="text-2xl font-bold tracking-tight"
          style={{ color: "var(--color-text-primary)" }}
        >
          {value}
        </p>
        <span
          className="inline-flex items-center gap-1 text-sm font-semibold px-2 py-0.5 rounded-full"
          style={{
            color:
              changeType === "positive"
                ? "var(--color-positive)"
                : changeType === "negative"
                  ? "var(--color-negative)"
                  : "var(--color-text-muted)",
            backgroundColor:
              changeType === "positive"
                ? "rgba(16, 185, 129, 0.12)"
                : changeType === "negative"
                  ? "rgba(244, 63, 94, 0.12)"
                  : "rgba(100, 116, 139, 0.12)",
          }}
        >
          {changeType === "positive" && <TrendingUp size={14} />}
          {changeType === "negative" && <TrendingDown size={14} />}
          {change}
        </span>
      </div>
    </div>
  );
}

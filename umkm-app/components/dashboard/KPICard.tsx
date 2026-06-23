"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { clsxMerge } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  iconBg?: string;
  children?: React.ReactNode;
  className?: string;
}

export default function KPICard({
  title,
  value,
  change,
  changeLabel,
  icon,
  iconBg = "#E0F5F4",
  children,
  className,
}: KPICardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div
      className={clsxMerge(
        "bg-white rounded-2xl p-5 card-hover border flex-1 min-w-0",
        className
      )}
      style={{ borderColor: "#F0F0F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: iconBg }}
        >
          {icon}
        </div>
        {children}
      </div>

      <div className="text-xs font-medium mb-1" style={{ color: "#9CA3AF" }}>
        {title}
      </div>
      <div className="text-2xl font-bold tracking-tight" style={{ color: "#111827" }}>
        {value}
      </div>

      {change !== undefined && (
        <div className="flex items-center gap-1 mt-2">
          <div
            className="flex items-center gap-0.5 text-xs font-semibold"
            style={{
              color: isPositive ? "#10B981" : isNegative ? "#EF4444" : "#9CA3AF",
            }}
          >
            {isPositive ? (
              <TrendingUp size={12} />
            ) : isNegative ? (
              <TrendingDown size={12} />
            ) : (
              <Minus size={12} />
            )}
            {isPositive ? "+" : ""}
            {change}%
          </div>
          <span className="text-xs" style={{ color: "#9CA3AF" }}>
            {changeLabel ?? "dari minggu lalu"}
          </span>
        </div>
      )}
    </div>
  );
}

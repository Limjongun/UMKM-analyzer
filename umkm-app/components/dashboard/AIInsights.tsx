"use client";

import { aiInsights } from "@/lib/mock-data";
import { TrendingUp, AlertTriangle, Clock, ArrowRight } from "lucide-react";
import Link from "next/link";

const icons: Record<string, React.ReactNode> = {
  TrendingUp: <TrendingUp size={16} />,
  AlertTriangle: <AlertTriangle size={16} />,
  Clock: <Clock size={16} />,
};

export default function AIInsights() {
  return (
    <div
      className="bg-white rounded-2xl p-5 border"
      style={{ borderColor: "#F0F0F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-base" style={{ color: "#111827" }}>
          Insights AI
        </h3>
        <Link
          href="/dashboard/analytics"
          className="text-xs font-semibold flex items-center gap-1 hover:gap-2 transition-all"
          style={{ color: "#0EA5A0" }}
        >
          Lihat Semua <ArrowRight size={12} />
        </Link>
      </div>

      <div className="space-y-3">
        {aiInsights.map((insight) => (
          <div
            key={insight.id}
            className="flex gap-3 p-3 rounded-xl cursor-pointer transition-all hover:scale-[1.01]"
            style={{ backgroundColor: insight.bgColor }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ backgroundColor: insight.color, color: "white" }}
            >
              {icons[insight.icon]}
            </div>
            <div>
              <span className="text-xs font-semibold" style={{ color: "#111827" }}>
                {insight.title}
              </span>{" "}
              <span className="text-xs" style={{ color: "#6B7280" }}>
                {insight.description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

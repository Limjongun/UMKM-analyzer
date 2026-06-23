"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { funnelData, weeklyRevenueData, trafficData } from "@/lib/mock-data";
import { formatRupiahShort, formatNumber } from "@/lib/utils";
import { Eye, MousePointer, ShoppingCart, TrendingUp } from "lucide-react";

export default function AnalyticsClient() {
  const conversionRate = ((356 / 124500) * 100).toFixed(2);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Impresi", value: "124.500", icon: <Eye size={18} />, color: "#6366F1", bg: "#EEF2FF", change: "+32%" },
          { label: "Total Klik", value: "8.320", icon: <MousePointer size={18} />, color: "#0EA5A0", bg: "#E0F5F4", change: "+18%" },
          { label: "Pembelian", value: "356", icon: <ShoppingCart size={18} />, color: "#10B981", bg: "#D1FAE5", change: "+12%" },
          { label: "Conversion Rate", value: `${conversionRate}%`, icon: <TrendingUp size={18} />, color: "#F59E0B", bg: "#FEF3C7", change: "+0.4%" },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: k.bg, color: k.color }}>{k.icon}</div>
              <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ backgroundColor: "#D1FAE5", color: "#10B981" }}>{k.change}</span>
            </div>
            <div className="text-xs" style={{ color: "#9CA3AF" }}>{k.label}</div>
            <div className="text-2xl font-bold mt-1" style={{ color: "#111827" }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5">
        {/* Revenue Area Chart */}
        <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
          <h3 className="font-bold text-base mb-4" style={{ color: "#111827" }}>Pendapatan Harian (Minggu Ini)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyRevenueData}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5A0" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0EA5A0" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000000}jt`} width={38} />
              <Tooltip formatter={(v: number) => formatRupiahShort(v)} />
              <Area type="monotone" dataKey="value" name="Pendapatan" stroke="#0EA5A0" strokeWidth={2.5} fill="url(#areaGrad)" dot={{ r: 4, fill: "#0EA5A0", strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Conversion Funnel */}
        <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
          <h3 className="font-bold text-base mb-4" style={{ color: "#111827" }}>Funnel Konversi</h3>
          <div className="space-y-2.5 mt-2">
            {funnelData.map((stage, i) => {
              const maxVal = funnelData[0].value;
              const pct = (stage.value / maxVal) * 100;
              return (
                <div key={stage.stage}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium" style={{ color: "#374151" }}>{stage.stage}</span>
                    <span className="font-bold" style={{ color: "#111827" }}>{formatNumber(stage.value)}</span>
                  </div>
                  <div className="h-7 rounded-lg overflow-hidden" style={{ backgroundColor: "#F3F4F6" }}>
                    <div
                      className="h-full rounded-lg flex items-center px-3 text-white text-xs font-semibold transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: stage.color, minWidth: "60px" }}
                    >
                      {pct.toFixed(0)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Traffic sources detail */}
      <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
        <h3 className="font-bold text-base mb-4" style={{ color: "#111827" }}>Detail Sumber Traffic</h3>
        <div className="grid grid-cols-4 gap-4">
          {trafficData.map((t) => (
            <div key={t.name} className="p-4 rounded-2xl border text-center" style={{ borderColor: "#F3F4F6" }}>
              <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center text-xl" style={{ backgroundColor: `${t.color}20` }}>
                {t.name === "Instagram" ? "📸" : t.name === "TikTok" ? "🎵" : t.name === "WhatsApp" ? "💬" : "🌐"}
              </div>
              <div className="text-2xl font-bold" style={{ color: "#111827" }}>{t.value}%</div>
              <div className="text-xs font-medium mt-1" style={{ color: "#9CA3AF" }}>{t.name}</div>
              <div className="mt-2 h-2 rounded-full" style={{ backgroundColor: "#F3F4F6" }}>
                <div className="h-full rounded-full" style={{ width: `${t.value}%`, backgroundColor: t.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

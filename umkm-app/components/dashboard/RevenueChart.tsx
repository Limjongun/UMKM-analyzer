"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { revenueChartData } from "@/lib/mock-data";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { formatRupiahShort } from "@/lib/utils";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="bg-white rounded-2xl shadow-xl p-4 border min-w-[180px]"
        style={{ borderColor: "#E5E7EB" }}
      >
        <div className="text-xs font-semibold mb-3" style={{ color: "#374151" }}>
          {label}
        </div>
        {payload.map((entry: any) => (
          <div key={entry.name} className="flex items-center gap-2 mb-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-xs" style={{ color: "#6B7280" }}>{entry.name}</span>
            <span className="text-xs font-bold ml-auto" style={{ color: "#111827" }}>
              {formatRupiahShort(entry.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function RevenueChart() {
  const [period, setPeriod] = useState("Mingguan");

  return (
    <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-base" style={{ color: "#111827" }}>
          Grafik Pendapatan
        </h3>
        <button
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all hover:border-teal-400"
          style={{ borderColor: "#E5E7EB", color: "#374151" }}
          onClick={() => setPeriod(period === "Mingguan" ? "Bulanan" : "Mingguan")}
        >
          {period}
          <ChevronDown size={13} />
        </button>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={revenueChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
          <XAxis
            dataKey="tanggal"
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v / 1000000}jt`}
            width={38}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "12px", color: "#6B7280", paddingTop: "12px" }}
          />
          <Line
            type="monotone"
            dataKey="pendapatan"
            name="Pendapatan"
            stroke="#0EA5A0"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#0EA5A0", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#0EA5A0", stroke: "white", strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="laba"
            name="Laba Bersih"
            stroke="#6EE7E0"
            strokeWidth={2}
            strokeDasharray="5 3"
            dot={{ r: 3, fill: "#6EE7E0", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#6EE7E0", stroke: "white", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

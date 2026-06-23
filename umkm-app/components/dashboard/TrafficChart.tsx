"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { trafficData } from "@/lib/mock-data";
import { ChevronDown } from "lucide-react";
import { formatNumber } from "@/lib/utils";

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const d = payload[0];
    return (
      <div className="bg-white rounded-xl shadow-lg p-3 border text-xs" style={{ borderColor: "#E5E7EB" }}>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.payload.color }} />
          <span style={{ color: "#374151" }}>{d.name}</span>
          <span className="font-bold ml-1" style={{ color: "#111827" }}>{d.value}%</span>
        </div>
      </div>
    );
  }
  return null;
};

export default function TrafficChart() {
  const total = 24560;

  return (
    <div
      className="bg-white rounded-2xl p-5 border"
      style={{ borderColor: "#F0F0F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-base" style={{ color: "#111827" }}>
          Sumber Traffic
        </h3>
        <button
          className="flex items-center gap-1 p-1.5 rounded-lg"
          style={{ color: "#9CA3AF" }}
        >
          <ChevronDown size={16} />
        </button>
      </div>

      {/* Donut chart */}
      <div className="relative flex items-center justify-center" style={{ height: 180 }}>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={trafficData}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
            >
              {trafficData.map((entry, index) => (
                <Cell key={index} fill={entry.color} strokeWidth={0} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div
          className="absolute flex flex-col items-center justify-center pointer-events-none"
          style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
        >
          <div className="text-xs font-medium" style={{ color: "#9CA3AF" }}>Total</div>
          <div className="text-2xl font-bold" style={{ color: "#111827" }}>
            {formatNumber(total)}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 space-y-2.5">
        {trafficData.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs flex-1" style={{ color: "#374151" }}>
              {item.name}
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: "#9CA3AF" }}
            >
              {item.value}%
            </span>
            <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "#F3F4F6" }}>
              <div
                className="h-full rounded-full"
                style={{ width: `${item.value}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

interface HealthyScoreGaugeProps {
  score: number;
}

export default function HealthyScoreGauge({ score }: HealthyScoreGaugeProps) {
  const radius = 36;
  const circ = 2 * Math.PI * radius;
  // Only show 270° arc (from 135° to 405°)
  const arcLength = circ * 0.75;
  const filled = (score / 100) * arcLength;
  const gap = arcLength - filled;

  const getColor = (s: number) => {
    if (s >= 80) return "#10B981";
    if (s >= 60) return "#F59E0B";
    return "#EF4444";
  };

  const getLabel = (s: number) => {
    if (s >= 80) return "Bagus 🔥";
    if (s >= 60) return "Cukup";
    return "Perlu Perhatian";
  };

  const color = getColor(score);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: 90, height: 90 }}>
        <svg width={90} height={90} style={{ transform: "rotate(135deg)" }}>
          {/* Background arc */}
          <circle
            cx={45}
            cy={45}
            r={radius}
            fill="none"
            stroke="#F3F4F6"
            strokeWidth={8}
            strokeDasharray={`${arcLength} ${circ - arcLength}`}
            strokeLinecap="round"
          />
          {/* Filled arc */}
          <circle
            cx={45}
            cy={45}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={8}
            strokeDasharray={`${filled} ${circ - filled}`}
            strokeLinecap="round"
            style={{ transition: "stroke-dasharray 1s ease" }}
          />
        </svg>
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ top: "4px" }}
        >
          <span className="text-2xl font-black" style={{ color: "#111827", lineHeight: 1 }}>
            {score}
          </span>
          <span className="text-[9px] font-medium" style={{ color: "#9CA3AF" }}>
            /100
          </span>
        </div>
      </div>
      <span className="text-xs font-semibold mt-1" style={{ color }}>
        {getLabel(score)}
      </span>
    </div>
  );
}

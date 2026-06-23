"use client";

import { adPerformance } from "@/lib/mock-data";
import { formatRupiahShort } from "@/lib/utils";
import { ArrowRight, Zap } from "lucide-react";
import Link from "next/link";

const platformIcons: Record<string, string> = {
  instagram: "📸",
  facebook: "👤",
  tiktok: "🎵",
};

export default function AdPerformance() {
  return (
    <div
      className="bg-white rounded-2xl p-5 border"
      style={{ borderColor: "#F0F0F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-base" style={{ color: "#111827" }}>
          Kinerja Iklan
        </h3>
        <Link
          href="/dashboard/ads"
          className="text-xs font-semibold flex items-center gap-1 hover:gap-2 transition-all"
          style={{ color: "#0EA5A0" }}
        >
          Lihat Semua <ArrowRight size={12} />
        </Link>
      </div>

      <div className="space-y-3">
        {adPerformance.map((ad) => (
          <div
            key={ad.platform}
            className="flex items-center gap-3 p-3 rounded-xl border transition-all hover:border-teal-200 hover:bg-teal-50/30"
            style={{ borderColor: "#F3F4F6" }}
          >
            {/* Platform icon */}
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
              style={{ backgroundColor: `${ad.color}18` }}
            >
              {platformIcons[ad.icon]}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold" style={{ color: "#111827" }}>
                {ad.platform}
              </div>
              <div
                className="text-xs font-semibold flex items-center gap-1"
                style={{ color: "#10B981" }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                {ad.status}
              </div>
            </div>

            <div className="text-right flex-shrink-0">
              <div className="text-sm font-bold" style={{ color: "#111827" }}>
                {formatRupiahShort(ad.spend)}
              </div>
              <div className="flex items-center justify-end gap-1 text-xs" style={{ color: "#0EA5A0" }}>
                <Zap size={10} />
                <span className="font-semibold">{ad.roas}x ROAS</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Link
        href="/dashboard/ads"
        className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition-all hover:bg-teal-50 hover:border-teal-300"
        style={{ borderColor: "#E5E7EB", color: "#0EA5A0" }}
      >
        Kelola Iklan <ArrowRight size={14} />
      </Link>
    </div>
  );
}

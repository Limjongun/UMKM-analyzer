"use client";

import { topProducts } from "@/lib/mock-data";
import { formatRupiahShort } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, ArrowRight } from "lucide-react";
import Link from "next/link";

const trendIcon = (trend: string) => {
  if (trend === "up") return <TrendingUp size={12} style={{ color: "#10B981" }} />;
  if (trend === "down") return <TrendingDown size={12} style={{ color: "#EF4444" }} />;
  return <Minus size={12} style={{ color: "#9CA3AF" }} />;
};

const productColors = ["#0EA5A0", "#6366F1", "#06B6D4", "#F59E0B"];
const productEmojis = ["☕", "📦", "🧊", "🫘"];

export default function TopProducts() {
  return (
    <div
      className="bg-white rounded-2xl p-5 border"
      style={{ borderColor: "#F0F0F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-base" style={{ color: "#111827" }}>
          Produk Terlaris
        </h3>
        <Link
          href="/dashboard/produk"
          className="text-xs font-semibold flex items-center gap-1 hover:gap-2 transition-all"
          style={{ color: "#0EA5A0" }}
        >
          Lihat Semua <ArrowRight size={12} />
        </Link>
      </div>

      <div className="space-y-3">
        {topProducts.map((product, index) => (
          <div
            key={product.id}
            className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-gray-50"
          >
            {/* Product avatar */}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-base flex-shrink-0"
              style={{ backgroundColor: `${productColors[index]}20` }}
            >
              {productEmojis[index]}
            </div>

            {/* Name & sold */}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate" style={{ color: "#111827" }}>
                {product.name}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>
                {product.sold.toLocaleString("id-ID")} terjual
              </div>
            </div>

            {/* Revenue + trend */}
            <div className="text-right flex-shrink-0">
              <div className="text-sm font-bold" style={{ color: "#111827" }}>
                {formatRupiahShort(product.revenue)}
              </div>
              <div className="flex items-center justify-end gap-0.5 mt-0.5">
                {trendIcon(product.trend)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

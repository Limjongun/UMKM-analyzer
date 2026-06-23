"use client";

import Link from "next/link";
import {
  Wallet,
  Package,
  Megaphone,
  Sparkles,
  BarChart3,
  ShoppingCart,
  BoxSelect,
  Bot,
} from "lucide-react";

const modules = [
  { icon: Wallet, label: "Catat Keuangan", href: "/dashboard/keuangan", color: "#0EA5A0", bg: "#E0F5F4" },
  { icon: Package, label: "Tambah Produk", href: "/dashboard/produk", color: "#6366F1", bg: "#EEF2FF" },
  { icon: Megaphone, label: "Buat Iklan", href: "/dashboard/ads", color: "#E1306C", bg: "#FEE2EE" },
  { icon: Sparkles, label: "Buat Konten AI", href: "/dashboard/ai-content", color: "#F59E0B", bg: "#FEF3C7" },
  { icon: BarChart3, label: "Lihat Analytics", href: "/dashboard/analytics", color: "#8B5CF6", bg: "#EDE9FE" },
  { icon: ShoppingCart, label: "Kelola Pesanan", href: "/dashboard/pesanan", color: "#10B981", bg: "#D1FAE5" },
  { icon: BoxSelect, label: "Cek Stok", href: "/dashboard/inventory", color: "#F97316", bg: "#FFEDD5" },
  { icon: Bot, label: "AI Assistant", href: "/dashboard/ai-content", color: "#06B6D4", bg: "#CFFAFE" },
];

export default function QuickModules() {
  return (
    <div
      className="bg-white rounded-2xl p-5 border"
      style={{ borderColor: "#F0F0F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
    >
      <div className="mb-4">
        <h3 className="font-bold text-base" style={{ color: "#111827" }}>
          Modul Cepat
        </h3>
        <p className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>
          Akses cepat ke fitur yang sering digunakan
        </p>
      </div>

      <div className="grid grid-cols-8 gap-3">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.label}
              href={mod.href}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl cursor-pointer transition-all hover:scale-105 active:scale-95 group"
              style={{ backgroundColor: mod.bg }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: mod.color }}
              >
                <Icon size={18} color="white" />
              </div>
              <span
                className="text-xs font-medium text-center leading-tight"
                style={{ color: "#374151" }}
              >
                {mod.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

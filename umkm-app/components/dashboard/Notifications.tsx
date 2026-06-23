"use client";

import { notifications } from "@/lib/mock-data";
import { Package, BarChart2, ShoppingBag, FileText, Zap, ArrowRight } from "lucide-react";
import Link from "next/link";

const iconMap: Record<string, React.ReactNode> = {
  Package: <Package size={15} />,
  BarChart2: <BarChart2 size={15} />,
  ShoppingBag: <ShoppingBag size={15} />,
  FileText: <FileText size={15} />,
  Zap: <Zap size={15} />,
};

export default function Notifications() {
  return (
    <div
      className="bg-white rounded-2xl p-5 border"
      style={{ borderColor: "#F0F0F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-base" style={{ color: "#111827" }}>
          Notifikasi
        </h3>
        <Link
          href="/dashboard"
          className="text-xs font-semibold flex items-center gap-1 hover:gap-2 transition-all"
          style={{ color: "#0EA5A0" }}
        >
          Lihat Semua <ArrowRight size={12} />
        </Link>
      </div>

      <div className="space-y-2.5">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className="flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-gray-50 group"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ backgroundColor: `${notif.color}18`, color: notif.color }}
            >
              {iconMap[notif.icon]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium leading-snug" style={{ color: "#111827" }}>
                {notif.title}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>
                {notif.time}
              </div>
            </div>
            <ArrowRight
              size={13}
              className="flex-shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: "#9CA3AF" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

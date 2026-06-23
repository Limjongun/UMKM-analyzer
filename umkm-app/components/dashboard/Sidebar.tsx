"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  Package,
  ShoppingCart,
  Boxes,
  Megaphone,
  Sparkles,
  BarChart3,
  Zap,
  MessageSquare,
  Users,
  FileText,
  Settings,
  ChevronRight,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

const navSections = [
  {
    title: null,
    items: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "CORE",
    items: [
      { icon: Wallet, label: "Keuangan", href: "/dashboard/keuangan", hasChild: true },
      { icon: Package, label: "Produk", href: "/dashboard/produk", hasChild: true },
      { icon: ShoppingCart, label: "Pesanan", href: "/dashboard/pesanan", hasChild: true },
      { icon: Boxes, label: "Inventory", href: "/dashboard/inventory", hasChild: true },
    ],
  },
  {
    title: "MARKETING",
    items: [
      { icon: Megaphone, label: "Ads Manager", href: "/dashboard/ads", hasChild: true },
      { icon: Sparkles, label: "AI Content", href: "/dashboard/ai-content", hasChild: true },
      { icon: BarChart3, label: "Analytics", href: "/dashboard/analytics", hasChild: true },
    ],
  },
  {
    title: "AUTOMATION",
    items: [
      { icon: Zap, label: "Automation", href: "/dashboard/automation", hasChild: true },
      { icon: MessageSquare, label: "Auto Reply", href: "/dashboard/auto-reply", hasChild: true },
    ],
  },
  {
    title: "OTHER",
    items: [
      { icon: Users, label: "CRM", href: "/dashboard/crm" },
      { icon: FileText, label: "Laporan", href: "/dashboard/laporan" },
      { icon: Settings, label: "Pengaturan", href: "/dashboard/pengaturan" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex flex-col h-screen w-[210px] flex-shrink-0"
      style={{ backgroundColor: "#0F2830" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: "#0EA5A0" }}
        >
          <TrendingUp size={18} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <div className="text-white font-bold text-sm leading-tight">UMKM</div>
          <div className="text-xs font-medium" style={{ color: "#0EA5A0" }}>
            Smart OS
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-5">
        {navSections.map((section, si) => (
          <div key={si}>
            {section.title && (
              <div
                className="text-xs font-semibold mb-2 px-2"
                style={{ color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em" }}
              >
                {section.title}
              </div>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium group transition-all duration-150"
                    style={{
                      backgroundColor: isActive ? "#0EA5A0" : "transparent",
                      color: isActive ? "#ffffff" : "rgba(255,255,255,0.6)",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(14,165,160,0.15)";
                        (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.9)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                        (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)";
                      }
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
                      <span>{item.label}</span>
                    </div>
                    {item.hasChild && (
                      <ChevronRight
                        size={13}
                        style={{ opacity: isActive ? 1 : 0.4 }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Upgrade Card */}
      <div className="mx-3 mb-3 p-4 rounded-2xl" style={{ backgroundColor: "rgba(14,165,160,0.15)", border: "1px solid rgba(14,165,160,0.3)" }}>
        <div className="text-white font-bold text-sm mb-1">Upgrade ke Pro</div>
        <div className="text-xs mb-3" style={{ color: "rgba(255,255,255,0.6)" }}>
          Dapatkan fitur premium dan tingkatkan bisnis Anda sekarang!
        </div>
        <button
          className="w-full py-2 rounded-xl text-xs font-bold text-white transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-1"
          style={{ backgroundColor: "#0EA5A0" }}
        >
          <ArrowUpRight size={13} />
          Upgrade Sekarang
        </button>
      </div>

      {/* User Profile */}
      <div
        className="flex items-center gap-3 px-4 py-3 border-t"
        style={{ borderColor: "rgba(255,255,255,0.1)" }}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
          style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}
        >
          RM
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-white text-xs font-semibold truncate">Rizky Maulana</div>
          <div className="text-xs truncate" style={{ color: "rgba(255,255,255,0.45)" }}>Owner</div>
        </div>
        <ChevronRight size={14} style={{ color: "rgba(255,255,255,0.35)", flexShrink: 0 }} />
      </div>
    </aside>
  );
}

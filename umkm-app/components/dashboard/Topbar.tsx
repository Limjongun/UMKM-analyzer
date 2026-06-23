"use client";

import { Bell, Clock, ChevronDown, Calendar, Search } from "lucide-react";

interface TopbarProps {
  title: string;
  subtitle?: string;
}

export default function Topbar({ title, subtitle }: TopbarProps) {
  return (
    <header
      className="flex items-center justify-between px-6 py-4 border-b bg-white flex-shrink-0"
      style={{ borderColor: "#E5E7EB" }}
    >
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold" style={{ color: "#111827" }}>
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm mt-0.5" style={{ color: "#6B7280" }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Date Range Picker */}
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all hover:border-teal-400 hover:bg-teal-50"
          style={{ borderColor: "#E5E7EB", color: "#374151" }}
        >
          <Calendar size={15} style={{ color: "#0EA5A0" }} />
          <span>01 – 07 Mei 2024</span>
          <ChevronDown size={14} style={{ color: "#9CA3AF" }} />
        </button>

        {/* Search */}
        <button
          className="w-9 h-9 rounded-xl border flex items-center justify-center transition-all hover:border-teal-400 hover:bg-teal-50"
          style={{ borderColor: "#E5E7EB", color: "#6B7280" }}
        >
          <Search size={15} />
        </button>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl border flex items-center justify-center transition-all hover:border-teal-400 hover:bg-teal-50" style={{ borderColor: "#E5E7EB", color: "#6B7280" }}>
          <Bell size={16} />
          <span
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ backgroundColor: "#EF4444" }}
          />
        </button>

        {/* Time indicator */}
        <div className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl" style={{ color: "#9CA3AF", backgroundColor: "#F9FAFB" }}>
          <Clock size={13} />
          <span>Live</span>
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: "#10B981" }}
          />
        </div>

        {/* User avatar */}
        <div className="flex items-center gap-2 cursor-pointer group">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs"
            style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}
          >
            RM
          </div>
          <div className="hidden lg:block">
            <div className="text-sm font-semibold" style={{ color: "#111827" }}>
              Rizky Maulana
            </div>
            <div className="text-xs" style={{ color: "#9CA3AF" }}>Owner</div>
          </div>
          <ChevronDown size={14} style={{ color: "#9CA3AF" }} />
        </div>
      </div>
    </header>
  );
}

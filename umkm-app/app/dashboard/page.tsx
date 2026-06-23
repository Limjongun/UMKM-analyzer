"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/dashboard/Topbar";
import KPICard from "@/components/dashboard/KPICard";
import RevenueChart from "@/components/dashboard/RevenueChart";
import TrafficChart from "@/components/dashboard/TrafficChart";
import AIAssistant from "@/components/dashboard/AIAssistant";
import TopProducts from "@/components/dashboard/TopProducts";
import AIInsights from "@/components/dashboard/AIInsights";
import AdPerformance from "@/components/dashboard/AdPerformance";
import Notifications from "@/components/dashboard/Notifications";
import QuickModules from "@/components/dashboard/QuickModules";
import HealthyScoreGauge from "@/components/dashboard/HealthyScoreGauge";
import { kpiData } from "@/lib/mock-data";
import { fetchWithAuth } from "@/lib/api";
import {
  Wallet,
  TrendingUp,
  Percent,
  ShoppingBag,
  Heart,
} from "lucide-react";

export default function DashboardPage() {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netProfit: 0,
    transactionCount: 0,
  });

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const res = await fetchWithAuth("http://localhost:4000/api/dashboard/summary");
        const data = await res.json();
        setSummary(data);
      } catch (err) {
        console.error("Failed to load dashboard summary", err);
      }
    };
    loadSummary();
  }, []);

  const fmt = (n: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(n);

  // Calculate profit margin
  const margin = summary.totalIncome > 0 ? Math.round((summary.netProfit / summary.totalIncome) * 100) : 0;

  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Dashboard"
        subtitle="Ringkasan performa bisnis Anda hari ini"
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
        {/* KPI Row */}
        <div className="flex gap-4">
          <KPICard
            title="Total Pendapatan"
            value={fmt(summary.totalIncome)}
            change={summary.totalIncome > 0 ? "+Data Asli" : "-"}
            icon={<Wallet size={18} style={{ color: "#0EA5A0" }} />}
            iconBg="#E0F5F4"
          />
          <KPICard
            title="Total Laba Bersih"
            value={fmt(summary.netProfit)}
            change={summary.netProfit > 0 ? "+Data Asli" : "-"}
            icon={<TrendingUp size={18} style={{ color: "#6366F1" }} />}
            iconBg="#EEF2FF"
          />
          <KPICard
            title="Margin"
            value={`${margin}%`}
            change="Realtime"
            icon={<Percent size={18} style={{ color: "#F59E0B" }} />}
            iconBg="#FEF3C7"
          />
          <KPICard
            title="Total Transaksi"
            value={summary.transactionCount.toString()}
            change="Realtime"
            icon={<ShoppingBag size={18} style={{ color: "#10B981" }} />}
            iconBg="#D1FAE5"
          />
          {/* Healthy Score card */}
          <KPICard
            title="Healthy Score"
            value=""
            icon={<Heart size={18} style={{ color: "#EF4444" }} />}
            iconBg="#FEE2E2"
            className="min-w-[180px]"
          >
            <HealthyScoreGauge score={margin > 20 ? 95 : margin > 0 ? 70 : 40} />
          </KPICard>
        </div>

        {/* Row 2: Charts + AI Assistant */}
        <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 260px 340px" }}>
          <RevenueChart />
          <TrafficChart />
          <AIAssistant />
        </div>

        {/* Row 3: Products + Insights + Ads + Notifications */}
        <div className="grid gap-4" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
          <TopProducts />
          <AIInsights />
          <AdPerformance />
          <Notifications />
        </div>

        {/* Row 4: Quick Modules */}
        <QuickModules />
      </div>
    </div>
  );
}

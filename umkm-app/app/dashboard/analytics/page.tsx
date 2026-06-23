import Topbar from "@/components/dashboard/Topbar";
import AnalyticsClient from "./AnalyticsClient";

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar title="Analytics" subtitle="Analisis mendalam performa dan konversi bisnis Anda" />
      <AnalyticsClient />
    </div>
  );
}

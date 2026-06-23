import Topbar from "@/components/dashboard/Topbar";
import KeuanganClient from "./KeuanganClient";

export default function KeuanganPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar title="Keuangan" subtitle="Laporan keuangan dan arus kas bisnis Anda" />
      <KeuanganClient />
    </div>
  );
}

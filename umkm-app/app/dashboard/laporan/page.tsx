import Topbar from "@/components/dashboard/Topbar";
import { Download, FileText, Calendar } from "lucide-react";

const reports = [
  { name: "Laporan Keuangan — Mei 2026", type: "PDF", date: "01 Jun 2026", size: "2.4 MB", icon: "📊" },
  { name: "Laporan Produk Terlaris — Q2 2026", type: "PDF", date: "30 Mei 2026", size: "1.8 MB", icon: "📦" },
  { name: "Laporan Performa Iklan — Mei 2026", type: "PDF", date: "01 Jun 2026", size: "3.1 MB", icon: "📢" },
  { name: "Laporan Inventori — Mei 2026", type: "Excel", date: "01 Jun 2026", size: "890 KB", icon: "📋" },
  { name: "Laporan Pelanggan CRM — Q2 2026", type: "PDF", date: "30 Mei 2026", size: "1.2 MB", icon: "👥" },
];

export default function LaporanPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar title="Laporan" subtitle="Ekspor dan unduh laporan bisnis Anda" />
      <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
        {/* Generate Report Card */}
        <div className="bg-white rounded-2xl p-6 border" style={{ borderColor: "#F0F0F0", background: "linear-gradient(135deg, #0EA5A0 0%, #06B6D4 100%)" }}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-bold text-xl mb-1">Buat Laporan Baru</h3>
              <p className="text-white/80 text-sm">Generate laporan keuangan, produk, atau iklan secara otomatis</p>
            </div>
            <button className="px-6 py-3 bg-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg hover:shadow-xl transition-all" style={{ color: "#0EA5A0" }}>
              <FileText size={16} /> Generate Laporan
            </button>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
          <h3 className="font-bold text-base mb-4" style={{ color: "#111827" }}>Laporan Tersimpan</h3>
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.name} className="flex items-center gap-4 p-4 rounded-xl border transition-all hover:border-teal-200 hover:bg-teal-50/20 cursor-pointer" style={{ borderColor: "#F3F4F6" }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ backgroundColor: "#E0F5F4" }}>
                  {r.icon}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold" style={{ color: "#111827" }}>{r.name}</div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs" style={{ color: "#9CA3AF" }}>
                    <span className="flex items-center gap-1"><Calendar size={11} /> {r.date}</span>
                    <span>{r.size}</span>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2 py-1 rounded-md" style={{ backgroundColor: "#E0F5F4", color: "#0EA5A0" }}>{r.type}</span>
                <button className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:bg-teal-100" style={{ backgroundColor: "#E0F5F4" }}>
                  <Download size={15} style={{ color: "#0EA5A0" }} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

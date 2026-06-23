import Topbar from "@/components/dashboard/Topbar";

const customers = [
  { name: "Dinda P.", email: "dinda@email.com", totalOrder: 12, totalSpend: 1500000, lastOrder: "23 Jun 2026", segment: "VIP" },
  { name: "Budi S.", email: "budi@email.com", totalOrder: 8, totalSpend: 960000, lastOrder: "22 Jun 2026", segment: "Loyal" },
  { name: "Rina W.", email: "rina@email.com", totalOrder: 5, totalSpend: 612000, lastOrder: "20 Jun 2026", segment: "Regular" },
  { name: "Ahmad F.", email: "ahmad@email.com", totalOrder: 2, totalSpend: 187000, lastOrder: "15 Jun 2026", segment: "New" },
  { name: "Sari M.", email: "sari@email.com", totalOrder: 15, totalSpend: 2100000, lastOrder: "23 Jun 2026", segment: "VIP" },
];

const segmentColors: Record<string, { bg: string; text: string }> = {
  VIP: { bg: "#FEF3C7", text: "#D97706" },
  Loyal: { bg: "#D1FAE5", text: "#10B981" },
  Regular: { bg: "#DBEAFE", text: "#3B82F6" },
  New: { bg: "#F3F4F6", text: "#6B7280" },
};

export default function CRMPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar title="CRM" subtitle="Kelola hubungan pelanggan dan tingkatkan loyalitas" />
      <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total Pelanggan", value: "1.248", color: "#0EA5A0" },
            { label: "VIP", value: "89", color: "#D97706" },
            { label: "Pelanggan Baru (bulan ini)", value: "124", color: "#10B981" },
            { label: "Churn Rate", value: "3.2%", color: "#EF4444" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
              <div className="text-3xl font-black mb-1" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs font-medium" style={{ color: "#9CA3AF" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "#F0F0F0" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "#F3F4F6" }}>
            <h3 className="font-bold text-base" style={{ color: "#111827" }}>Daftar Pelanggan</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: "#F9FAFB" }}>
                {["Nama", "Email", "Total Order", "Total Belanja", "Terakhir Order", "Segmen", "Aksi"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold" style={{ color: "#6B7280" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "#F3F4F6" }}>
              {customers.map((c) => {
                const sc = segmentColors[c.segment];
                return (
                  <tr key={c.email} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}>
                          {c.name[0]}
                        </div>
                        <span className="text-sm font-semibold" style={{ color: "#111827" }}>{c.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs" style={{ color: "#9CA3AF" }}>{c.email}</td>
                    <td className="px-5 py-4 text-sm font-bold" style={{ color: "#111827" }}>{c.totalOrder}</td>
                    <td className="px-5 py-4 text-sm font-bold" style={{ color: "#0EA5A0" }}>Rp {c.totalSpend.toLocaleString("id-ID")}</td>
                    <td className="px-5 py-4 text-xs" style={{ color: "#9CA3AF" }}>{c.lastOrder}</td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ backgroundColor: sc.bg, color: sc.text }}>{c.segment}</span>
                    </td>
                    <td className="px-5 py-4">
                      <button className="text-xs px-3 py-1.5 rounded-lg font-medium" style={{ backgroundColor: "#E0F5F4", color: "#0EA5A0" }}>Lihat</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

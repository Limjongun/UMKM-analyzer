import Topbar from "@/components/dashboard/Topbar";

const automations = [
  { name: "Post Instagram Otomatis", description: "Jadwalkan konten Instagram setiap hari pukul 19.00", status: "Aktif", trigger: "Terjadwal", icon: "📸", color: "#E1306C" },
  { name: "Auto Reply WhatsApp", description: "Balas pesan masuk otomatis di luar jam kerja", status: "Aktif", trigger: "Event", icon: "💬", color: "#25D366" },
  { name: "Low Stock Alert", description: "Kirim notifikasi saat stok di bawah minimum", status: "Aktif", trigger: "Kondisi", icon: "📦", color: "#F59E0B" },
  { name: "Campaign Budget Optimizer", description: "Alokasikan ulang budget iklan setiap Senin", status: "Nonaktif", trigger: "Terjadwal", icon: "💰", color: "#6366F1" },
  { name: "Order Confirmation", description: "Kirim konfirmasi pesanan otomatis ke pelanggan", status: "Aktif", trigger: "Event", icon: "✅", color: "#10B981" },
];

export default function AutomationPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar title="Automation" subtitle="Atur workflow otomatis untuk menghemat waktu Anda" />
      <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            {[
              { label: "Automation Aktif", value: "4", color: "#10B981" },
              { label: "Dijalankan Hari Ini", value: "18", color: "#0EA5A0" },
              { label: "Hemat Waktu", value: "~3 jam/hari", color: "#6366F1" },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl px-5 py-4 border flex items-center gap-3" style={{ borderColor: "#F0F0F0" }}>
                <div className="text-xl font-black" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs" style={{ color: "#9CA3AF" }}>{s.label}</div>
              </div>
            ))}
          </div>
          <button className="px-5 py-2.5 rounded-xl text-sm font-bold text-white flex items-center gap-2" style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}>
            + Buat Automation
          </button>
        </div>

        <div className="space-y-3">
          {automations.map((a) => (
            <div key={a.name} className="bg-white rounded-2xl p-5 border flex items-center gap-4 transition-all hover:shadow-md" style={{ borderColor: "#F0F0F0" }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ backgroundColor: `${a.color}15` }}>
                {a.icon}
              </div>
              <div className="flex-1">
                <div className="font-bold text-sm" style={{ color: "#111827" }}>{a.name}</div>
                <div className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>{a.description}</div>
              </div>
              <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ backgroundColor: "#F3F4F6", color: "#6B7280" }}>
                {a.trigger}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{
                  backgroundColor: a.status === "Aktif" ? "#D1FAE5" : "#F3F4F6",
                  color: a.status === "Aktif" ? "#10B981" : "#9CA3AF"
                }}>
                  {a.status}
                </span>
                <div
                  className="w-11 h-6 rounded-full relative cursor-pointer transition-all"
                  style={{ backgroundColor: a.status === "Aktif" ? "#0EA5A0" : "#E5E7EB" }}
                >
                  <div
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all"
                    style={{ left: a.status === "Aktif" ? "24px" : "4px" }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

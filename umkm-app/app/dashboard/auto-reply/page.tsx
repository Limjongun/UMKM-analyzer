import Topbar from "@/components/dashboard/Topbar";
import { MessageSquare, Send } from "lucide-react";

export default function AutoReplyPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar title="Auto Reply" subtitle="Atur balasan otomatis untuk pesan pelanggan" />
      <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Pesan Masuk Hari Ini", value: "84", color: "#0EA5A0" },
            { label: "Auto Reply Terkirim", value: "71", color: "#10B981" },
            { label: "Response Rate", value: "84.5%", color: "#6366F1" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
              <div className="text-3xl font-black mb-1" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs font-medium" style={{ color: "#9CA3AF" }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
          <h3 className="font-bold text-base mb-4" style={{ color: "#111827" }}>Template Balasan Otomatis</h3>
          <div className="space-y-3">
            {[
              { trigger: "Harga / Berapa harga?", reply: "Halo! Terima kasih sudah bertanya 😊 Untuk info harga lengkap, silahkan cek katalog kami di link bio. Ada pertanyaan lain?" },
              { trigger: "Order / Mau pesan", reply: "Terima kasih mau berbelanja di toko kami! 🛒 Silahkan isi form order di link ini: [LINK]. Tim kami akan konfirmasi dalam 5 menit." },
              { trigger: "Di luar jam kerja (22.00 - 08.00)", reply: "Halo! Toko kami sedang tutup saat ini. Kami buka kembali pukul 08.00 WIB. Pesan Anda sudah kami catat dan akan kami balas secepatnya! 🙏" },
            ].map((t, i) => (
              <div key={i} className="p-4 rounded-2xl border" style={{ borderColor: "#F3F4F6" }}>
                <div className="text-xs font-semibold mb-2" style={{ color: "#0EA5A0" }}>Trigger: {t.trigger}</div>
                <div className="text-sm p-3 rounded-xl" style={{ backgroundColor: "#F9FAFB", color: "#374151" }}>{t.reply}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

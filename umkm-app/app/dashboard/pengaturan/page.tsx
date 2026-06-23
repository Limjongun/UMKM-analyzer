import Topbar from "@/components/dashboard/Topbar";
import { User, Bell, Shield, CreditCard, Globe } from "lucide-react";

const settingsSections = [
  { icon: User, label: "Profil Bisnis", desc: "Kelola informasi bisnis dan akun Anda" },
  { icon: Bell, label: "Notifikasi", desc: "Atur preferensi notifikasi dan alert" },
  { icon: Shield, label: "Keamanan", desc: "Password, 2FA, dan keamanan akun" },
  { icon: CreditCard, label: "Billing & Langganan", desc: "Kelola paket dan metode pembayaran" },
  { icon: Globe, label: "Integrasi", desc: "Hubungkan dengan platform eksternal" },
];

export default function PengaturanPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar title="Pengaturan" subtitle="Kelola preferensi dan konfigurasi akun bisnis Anda" />
      <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
        {/* Profile Card */}
        <div className="bg-white rounded-2xl p-6 border flex items-center gap-6" style={{ borderColor: "#F0F0F0" }}>
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl text-white font-black" style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}>
            RM
          </div>
          <div>
            <div className="text-xl font-black" style={{ color: "#111827" }}>Rizky Maulana</div>
            <div className="text-sm" style={{ color: "#9CA3AF" }}>rizky@dapur-sehat.id · Owner</div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "#D1FAE5", color: "#10B981" }}>
              ✓ Terverifikasi · Paket Pro
            </div>
          </div>
          <button className="ml-auto px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all hover:border-teal-400" style={{ borderColor: "#E5E7EB", color: "#374151" }}>
            Edit Profil
          </button>
        </div>

        {/* Settings list */}
        <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "#F0F0F0" }}>
          {settingsSections.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className={`flex items-center gap-4 px-6 py-5 cursor-pointer hover:bg-gray-50 transition-all ${i < settingsSections.length - 1 ? "border-b" : ""}`} style={{ borderColor: "#F3F4F6" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "#E0F5F4", color: "#0EA5A0" }}>
                  <Icon size={18} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold" style={{ color: "#111827" }}>{s.label}</div>
                  <div className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>{s.desc}</div>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>
              </div>
            );
          })}
        </div>

        {/* Danger Zone */}
        <div className="bg-white rounded-2xl p-6 border" style={{ borderColor: "#FCA5A5" }}>
          <h3 className="font-bold text-sm mb-1" style={{ color: "#EF4444" }}>Danger Zone</h3>
          <p className="text-xs mb-4" style={{ color: "#9CA3AF" }}>Tindakan di bawah ini bersifat permanen dan tidak dapat dibatalkan.</p>
          <button className="px-4 py-2 rounded-xl border text-xs font-semibold transition-all hover:bg-red-50" style={{ borderColor: "#FCA5A5", color: "#EF4444" }}>
            Hapus Akun
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Sparkles, Copy, RefreshCw, Check, Instagram, Hash } from "lucide-react";

const contentTypes = [
  { id: "caption", label: "Caption Instagram", icon: "📸" },
  { id: "tiktok", label: "Script TikTok", icon: "🎵" },
  { id: "headline", label: "Headline Iklan", icon: "📢" },
  { id: "description", label: "Deskripsi Produk", icon: "📝" },
  { id: "hashtag", label: "Hashtag Viral", icon: "#️⃣" },
];

const tones = ["Kasual", "Formal", "Persuasif", "Naratif", "Humor"];

const sampleOutputs: Record<string, string> = {
  caption: `☕ Kopi Susu Gula Aren yang bikin hari-harimu lebih manis!\n\nDibuat dari biji kopi Arabica pilihan + gula aren asli, setiap tegukan bawa kamu ke momen yang sempurna ☁️\n\n✨ Promo spesial hari ini:\n📦 Beli 3 gratis 1!\n🚚 Gratis ongkir se-kota\n\nOrder sekarang via link di bio atau chat WA kami! 💬\n\n#KopiSusuGulaMae #KopiLokal #UMKMBangkit #MinumanKekinian`,
  tiktok: `[HOOK - 3 detik pertama]\n"Hei, tau nggak kalau kopi ini lagi viral banget?"\n\n[BODY]\n- Tampilkan produk dari dekat\n- Ceritakan bahan premium yang digunakan\n- Tunjukkan proses pembuatan\n\n[CTA]\n"Link di bio, stok terbatas!"\n\n[TRENDING SOUND: gunakan audio viral minggu ini]`,
  headline: `🔥 "Kopi Susu Gula Aren TERBAIK — Rasa Premium, Harga Terjangkau!"\n\n"Bosan Kopi Biasa? Coba Yang Ini — 10.000+ Customer Sudah Buktikan!"\n\n"Diskon 30% Hari Ini Saja — Kopi Susu Gula Aren Premium dari Kebun Lokal"`,
  description: `Kopi Susu Gula Aren Premium kami dibuat dari biji kopi Arabica Grade A yang dipanggang sempurna, dipadukan dengan gula aren organik pilihan dari petani lokal.\n\n✅ Tanpa pengawet\n✅ Tanpa pewarna buatan\n✅ 100% bahan alami\n\nNikmati cita rasa kopi yang kaya dengan sentuhan manis gula aren yang alami. Cocok untuk teman kerja, belajar, atau momen santai bersama keluarga.`,
  hashtag: `#KopiSusuGulaMae #GulaMaren #KopiLokal #KopiArabica #UMKMIndonesia #KopiIndonesia #MinumanViral #KopiKekinian #BoostBisnis #KopiPremium #LocalBrand #JualanOnline #Viral2024 #FYP #KopiSusu`,
};

export default function AIContentClient() {
  const [selectedType, setSelectedType] = useState("caption");
  const [selectedTone, setSelectedTone] = useState("Kasual");
  const [productName, setProductName] = useState("Kopi Susu Gula Aren");
  const [generating, setGenerating] = useState(false);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = () => {
    setGenerating(true);
    setOutput("");
    setTimeout(() => {
      setOutput(sampleOutputs[selectedType] || sampleOutputs["caption"]);
      setGenerating(false);
    }, 1500);
  };

  const copy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6" style={{ backgroundColor: "#F3F7F8" }}>
      <div className="grid grid-cols-2 gap-5 h-full">
        {/* Left: Settings */}
        <div className="space-y-4">
          {/* Content type */}
          <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
            <h3 className="font-bold text-sm mb-3" style={{ color: "#111827" }}>Jenis Konten</h3>
            <div className="grid grid-cols-3 gap-2">
              {contentTypes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedType(t.id)}
                  className="flex flex-col items-center gap-1 p-3 rounded-xl border text-center transition-all"
                  style={{
                    borderColor: selectedType === t.id ? "#0EA5A0" : "#F3F4F6",
                    backgroundColor: selectedType === t.id ? "#E0F5F4" : "white",
                  }}
                >
                  <span className="text-2xl">{t.icon}</span>
                  <span className="text-xs font-medium" style={{ color: selectedType === t.id ? "#0EA5A0" : "#6B7280" }}>
                    {t.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Product + Tone */}
          <div className="bg-white rounded-2xl p-5 border space-y-4" style={{ borderColor: "#F0F0F0" }}>
            <div>
              <label className="text-xs font-semibold mb-1.5 block" style={{ color: "#374151" }}>Nama Produk</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none focus:border-teal-400 transition-all"
                style={{ borderColor: "#E5E7EB", color: "#111827" }}
              />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1.5 block" style={{ color: "#374151" }}>Tone Penulisan</label>
              <div className="flex flex-wrap gap-2">
                {tones.map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setSelectedTone(tone)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
                    style={{
                      borderColor: selectedTone === tone ? "#0EA5A0" : "#E5E7EB",
                      backgroundColor: selectedTone === tone ? "#0EA5A0" : "white",
                      color: selectedTone === tone ? "white" : "#6B7280",
                    }}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generate button */}
          <button
            onClick={generate}
            disabled={generating}
            className="w-full py-4 rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-98 disabled:opacity-70"
            style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}
          >
            {generating ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                AI sedang menulis...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate Konten AI
              </>
            )}
          </button>
        </div>

        {/* Right: Output */}
        <div className="bg-white rounded-2xl p-5 border flex flex-col" style={{ borderColor: "#F0F0F0" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base" style={{ color: "#111827" }}>Hasil Konten AI</h3>
            {output && (
              <button
                onClick={copy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
                style={{ backgroundColor: copied ? "#D1FAE5" : "#E0F5F4", color: copied ? "#10B981" : "#0EA5A0" }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Tersalin!" : "Salin"}
              </button>
            )}
          </div>

          {output ? (
            <div className="flex-1 whitespace-pre-line text-sm leading-relaxed overflow-y-auto" style={{ color: "#374151" }}>
              {output}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl" style={{ backgroundColor: "#E0F5F4" }}>
                ✨
              </div>
              <div className="text-sm font-medium" style={{ color: "#9CA3AF" }}>
                Pilih jenis konten, isi nama produk,<br />lalu klik &quot;Generate Konten AI&quot;
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import {
  TrendingUp,
  CheckCircle,
  Star,
  ArrowRight,
  Zap,
  Shield,
  Cloud,
  Users,
  BarChart3,
  Megaphone,
  Sparkles,
  Package,
  ShoppingCart,
  Bot,
} from "lucide-react";

const features = [
  { icon: Package, label: "Manajemen Produk", desc: "Kelola produk & harga", color: "#0EA5A0", bg: "#E0F5F4" },
  { icon: BarChart3, label: "Keuangan & Laba", desc: "Pantau arus kas dan profit", color: "#6366F1", bg: "#EEF2FF" },
  { icon: Megaphone, label: "Iklan Otomatis", desc: "Buat & kelola iklan dengan AI", color: "#E1306C", bg: "#FEE2EE" },
  { icon: TrendingUp, label: "Analisis & Insight", desc: "Laporan lengkap dan rekomendasi AI", color: "#F59E0B", bg: "#FEF3C7" },
  { icon: ShoppingCart, label: "Stok & Pesanan", desc: "Pantau stok & kelola pesanan AI", color: "#10B981", bg: "#D1FAE5" },
  { icon: Users, label: "Pelanggan (CRM)", desc: "Kelola pelanggan & tingkatkan loyalitas", color: "#8B5CF6", bg: "#EDE9FE" },
  { icon: Bot, label: "Otomatisasi", desc: "Otomasi tugas rutin bisnis Anda", color: "#06B6D4", bg: "#CFFAFE" },
];

const testimonials = [
  { name: "Dinda P.", role: "Pemilik Dapur Sehat", text: "Setelah pakai UMKM Smart Growth OS, omzet toko saya naik 40% dalam 2 bulan. Semua jadi lebih teratur dan mudah dipantau!", avatar: "D", rating: 5 },
  { name: "Budi Santoso", role: "Owner Kopi Nusantara", text: "AI Assistantnya luar biasa! Bisa kasih rekomendasi strategi marketing yang tepat sasaran setiap minggu.", avatar: "B", rating: 5 },
  { name: "Rina Wijaya", role: "Founder Hijab Cantik", text: "Fitur ads managernya membantu saya menghemat budget iklan 30% dengan ROAS yang jauh lebih tinggi.", avatar: "R", rating: 5 },
];

const pricingPlans = [
  {
    name: "Free",
    price: "Gratis",
    desc: "Mulai tanpa biaya",
    features: ["Dashboard dasar", "Catat keuangan manual", "Laporan mingguan", "1 pengguna"],
    cta: "Mulai Gratis",
    highlight: false,
  },
  {
    name: "Pro",
    price: "Rp 299.000",
    period: "/bulan",
    desc: "Untuk bisnis yang ingin tumbuh",
    features: ["Semua fitur Free", "AI Business Assistant", "Ads Manager (3 platform)", "Analytics lanjutan", "Automation workflows", "AI Content Generator", "5 pengguna"],
    cta: "Coba 14 Hari Gratis",
    highlight: true,
    badge: "Paling Populer",
  },
  {
    name: "Enterprise",
    price: "Rp 999.000",
    period: "/bulan",
    desc: "Untuk bisnis skala besar",
    features: ["Semua fitur Pro", "Unlimited pengguna", "API Access", "Dedikasi Account Manager", "Integrasi custom", "SLA 99.9% uptime"],
    cta: "Hubungi Sales",
    highlight: false,
  },
];

export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    
    try {
      const res = await fetch("http://localhost:4000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name: "User Baru", // Default name
          email, 
          password,
          businessName: "Toko Baru" // Default business name
        })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Pendaftaran gagal");
      }
      
      localStorage.setItem("token", data.token);
      window.location.href = "/dashboard";
    } catch (err: any) {
      setErrorMsg(err.message);
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", backgroundColor: "#FAFBFC" }}>
      {/* Navbar */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 bg-white/90 backdrop-blur-md border-b"
        style={{ borderColor: "#E5E7EB" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#0EA5A0" }}>
            <TrendingUp size={18} color="white" />
          </div>
          <div>
            <div className="font-black text-sm" style={{ color: "#111827" }}>UMKM</div>
            <div className="text-xs font-semibold" style={{ color: "#0EA5A0" }}>Smart Growth OS</div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {["Fitur", "Keunggulan", "Harga", "Testimoni", "Blog", "FAQ"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-medium transition-colors hover:text-teal-600" style={{ color: "#374151" }}>
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login" className="px-4 py-2 rounded-xl border text-sm font-semibold transition-all hover:border-teal-400" style={{ borderColor: "#E5E7EB", color: "#374151" }}>
            Masuk
          </Link>
          <Link href="/login" className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90" style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}>
            Daftar Gratis
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-28 pb-16 px-8" style={{ minHeight: "100vh" }}>
        <div className="max-w-7xl mx-auto grid grid-cols-2 gap-12 items-start">
          {/* Left */}
          <div className="pt-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-xs font-semibold" style={{ backgroundColor: "#E0F5F4", color: "#0EA5A0" }}>
              <Zap size={12} />
              Platform All-in-One untuk UMKM
            </div>

            <h1 className="text-5xl font-black leading-tight mb-6" style={{ color: "#111827" }}>
              Kelola Bisnis UMKM<br />
              Lebih Cerdas,{" "}
              <span style={{ color: "#0EA5A0" }}>Tumbuh</span>{" "}
              Lebih Cepat
            </h1>

            <p className="text-lg mb-8" style={{ color: "#6B7280", lineHeight: 1.7 }}>
              Satu platform untuk mengelola penjualan, keuangan, stok, iklan, dan analisis bisnis — semua terintegrasi dan dibantu AI.
            </p>

            {/* Value props */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              {[
                { icon: CheckCircle, label: "Mudah Digunakan", desc: "Dirancang khusus untuk UMKM" },
                { icon: Bot, label: "Dibantu AI", desc: "Insights & rekomendasi untuk keputusan tepat" },
                { icon: Shield, label: "Aman & Terpercaya", desc: "Keamanan data tingkat enterprise" },
                { icon: Cloud, label: "Akses Kapan Saja", desc: "Kelola bisnis dari mana saja" },
              ].map((vp) => {
                const Icon = vp.icon;
                return (
                  <div key={vp.label} className="flex items-start gap-2.5 p-3 rounded-xl" style={{ backgroundColor: "#F9FAFB" }}>
                    <Icon size={16} style={{ color: "#0EA5A0", flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <div className="text-sm font-bold" style={{ color: "#111827" }}>{vp.label}</div>
                      <div className="text-xs" style={{ color: "#9CA3AF" }}>{vp.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Stats */}
            <div className="flex gap-8 mb-6">
              {[
                { value: "10.000+", label: "UMKM Terdaftar" },
                { value: "1.5M+", label: "Transaksi Dikelola" },
                { value: "98%", label: "Kepuasan Pengguna" },
                { value: "24/7", label: "Customer Support" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-2xl font-black" style={{ color: "#0EA5A0" }}>{s.value}</div>
                  <div className="text-xs" style={{ color: "#9CA3AF" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <p className="text-xs text-center mb-4" style={{ color: "#9CA3AF" }}>
              Dipercaya oleh ribuan UMKM di Indonesia
            </p>

            {/* Brand logos */}
            <div className="flex items-center gap-6 flex-wrap">
              {["Dapur Sehat", "Kopi Nusantara", "Toko Bunda", "Hijab Cantik", "Pastel Manis", "Mebel Jaya"].map((brand) => (
                <span key={brand} className="text-xs font-semibold" style={{ color: "#D1D5DB" }}>
                  {brand}
                </span>
              ))}
            </div>
          </div>

          {/* Right — Register Card */}
          <div className="sticky top-24">
            <div className="bg-white rounded-3xl p-8 border shadow-2xl" style={{ borderColor: "#F0F0F0", boxShadow: "0 20px 60px rgba(14, 165, 160, 0.15)" }}>
              <h2 className="text-2xl font-black mb-1" style={{ color: "#111827" }}>Mulai Kelola Bisnis</h2>
              <h2 className="text-2xl font-black mb-2" style={{ color: "#0EA5A0" }}>Lebih Cerdas Hari Ini</h2>
              <p className="text-sm mb-6" style={{ color: "#9CA3AF" }}>
                Daftar gratis dan nikmati semua fitur dasar selamanya.
              </p>

              <form onSubmit={handleRegister} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-lg text-sm bg-red-50 text-red-600 border border-red-200">
                    {errorMsg}
                  </div>
                )}
                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: "#374151" }}>Email atau Nomor WhatsApp</label>
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl border" style={{ borderColor: "#E5E7EB" }}>
                    <Users size={15} style={{ color: "#9CA3AF" }} />
                    <input
                      type="text"
                      placeholder="Masukkan email atau nomor WhatsApp"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="flex-1 outline-none text-sm"
                      style={{ color: "#111827" }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold mb-1.5 block" style={{ color: "#374151" }}>Kata Sandi</label>
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl border" style={{ borderColor: "#E5E7EB" }}>
                    <Shield size={15} style={{ color: "#9CA3AF" }} />
                    <input
                      type="password"
                      placeholder="Masukkan kata sandi"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="flex-1 outline-none text-sm"
                      style={{ color: "#111827" }}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center py-3.5 rounded-xl text-white font-bold text-sm transition-all hover:opacity-90 active:scale-98 disabled:opacity-70"
                  style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}
                >
                  {loading ? "Sedang mendaftar..." : "Daftar Gratis"}
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px" style={{ backgroundColor: "#E5E7EB" }} />
                  <span className="text-xs" style={{ color: "#9CA3AF" }}>atau daftar dengan</span>
                  <div className="flex-1 h-px" style={{ backgroundColor: "#E5E7EB" }} />
                </div>

                {/* OAuth buttons */}
                {[
                  { label: "Google", icon: "G", color: "#EA4335" },
                  { label: "Facebook", icon: "f", color: "#1877F2" },
                ].map((oauth) => (
                  <button
                    key={oauth.label}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-all hover:bg-gray-50"
                    style={{ borderColor: "#E5E7EB", color: "#374151" }}
                  >
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-black flex-shrink-0" style={{ backgroundColor: oauth.color }}>
                      {oauth.icon}
                    </span>
                    {oauth.label}
                  </button>
                ))}

                <p className="text-center text-xs" style={{ color: "#9CA3AF" }}>
                  Sudah punya akun?{" "}
                  <Link href="/login" className="font-semibold hover:underline" style={{ color: "#0EA5A0" }}>
                    Masuk di sini
                  </Link>
                </p>
              </form>
            </div>

            {/* Testimonial card */}
            <div className="mt-4 bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
              <div className="flex items-start gap-3">
                <span className="text-4xl text-teal-400">&ldquo;</span>
                <div>
                  <p className="text-sm leading-relaxed" style={{ color: "#374151" }}>
                    Setelah pakai UMKM Smart Growth OS, omzet toko saya <strong>naik 40% dalam 2 bulan</strong>. Semua jadi lebih teratur dan mudah dipantau!
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}>D</div>
                    <div>
                      <div className="text-xs font-bold" style={{ color: "#111827" }}>Dinda P.</div>
                      <div className="text-xs" style={{ color: "#9CA3AF" }}>Pemilik Dapur Sehat</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="fitur" className="py-16 px-8" style={{ backgroundColor: "#F3F7F8" }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black mb-3" style={{ color: "#111827" }}>
              Semua yang Anda Butuhkan, Dalam Satu Platform
            </h2>
            <p className="text-base" style={{ color: "#6B7280" }}>
              Dari keuangan hingga iklan — semua dikelola dalam satu dashboard yang cerdas
            </p>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.label} className="bg-white rounded-2xl p-5 border card-hover cursor-pointer" style={{ borderColor: "#F0F0F0" }}>
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: f.bg }}>
                    <Icon size={22} style={{ color: f.color }} />
                  </div>
                  <div className="font-bold text-sm mb-1" style={{ color: "#111827" }}>{f.label}</div>
                  <div className="text-xs" style={{ color: "#9CA3AF" }}>{f.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimoni" className="py-16 px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black mb-3" style={{ color: "#111827" }}>Apa Kata Mereka?</h2>
            <p className="text-base" style={{ color: "#6B7280" }}>Ribuan UMKM sudah membuktikannya</p>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 border shadow-sm card-hover" style={{ borderColor: "#F0F0F0" }}>
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={14} fill="#F59E0B" color="#F59E0B" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: "#374151" }}>&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}>
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-bold text-sm" style={{ color: "#111827" }}>{t.name}</div>
                    <div className="text-xs" style={{ color: "#9CA3AF" }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="harga" className="py-16 px-8" style={{ backgroundColor: "#F3F7F8" }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black mb-3" style={{ color: "#111827" }}>Harga Transparan, Tanpa Kejutan</h2>
            <p className="text-base" style={{ color: "#6B7280" }}>Mulai gratis, upgrade kapan saja</p>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {pricingPlans.map((plan) => (
              <div
                key={plan.name}
                className="bg-white rounded-3xl p-7 border relative"
                style={{
                  borderColor: plan.highlight ? "#0EA5A0" : "#F0F0F0",
                  boxShadow: plan.highlight ? "0 8px 40px rgba(14,165,160,0.2)" : "0 1px 4px rgba(0,0,0,0.05)",
                }}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold text-white" style={{ backgroundColor: "#0EA5A0" }}>
                    {plan.badge}
                  </div>
                )}
                <div className="mb-5">
                  <div className="text-sm font-bold mb-1" style={{ color: "#9CA3AF" }}>{plan.name}</div>
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-black" style={{ color: "#111827" }}>{plan.price}</span>
                    {plan.period && <span className="text-sm mb-1" style={{ color: "#9CA3AF" }}>{plan.period}</span>}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#9CA3AF" }}>{plan.desc}</div>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm" style={{ color: "#374151" }}>
                      <CheckCircle size={15} style={{ color: "#0EA5A0", flexShrink: 0 }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/dashboard"
                  className="w-full flex items-center justify-center py-3 rounded-xl text-sm font-bold transition-all"
                  style={
                    plan.highlight
                      ? { background: "linear-gradient(135deg, #0EA5A0, #06B6D4)", color: "white" }
                      : { border: "1px solid #E5E7EB", color: "#374151" }
                  }
                >
                  {plan.cta} <ArrowRight size={14} className="ml-1" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-8 border-t" style={{ borderColor: "#E5E7EB", backgroundColor: "#111827" }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#0EA5A0" }}>
                <TrendingUp size={18} color="white" />
              </div>
              <div>
                <div className="font-black text-sm text-white">UMKM Smart Growth OS</div>
                <div className="text-xs" style={{ color: "#9CA3AF" }}>Platform Bisnis All-in-One untuk UMKM</div>
              </div>
            </div>
            <div className="flex gap-6">
              {["Privacy Policy", "Terms of Service", "Hubungi Kami"].map((link) => (
                <a key={link} href="#" className="text-xs hover:text-white transition-colors" style={{ color: "#9CA3AF" }}>{link}</a>
              ))}
            </div>
          </div>
          <div className="border-t pt-6 flex items-center justify-between" style={{ borderColor: "#374151" }}>
            <p className="text-xs" style={{ color: "#6B7280" }}>© 2026 UMKM Smart Growth OS. All rights reserved.</p>
            <p className="text-xs" style={{ color: "#6B7280" }}>Made with ❤️ for UMKM Indonesia</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

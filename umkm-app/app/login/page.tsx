"use client";

import Link from "next/link";
import { useState } from "react";
import { TrendingUp, Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    
    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || "Login gagal");
      }
      
      // Simpan token ke localStorage
      localStorage.setItem("token", data.token);
      window.location.href = "/dashboard";
    } catch (err: any) {
      setErrorMsg(err.message);
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Left Panel */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0F2830 0%, #0EA5A0 100%)" }}
      >
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: `${150 + i * 80}px`,
                height: `${150 + i * 80}px`,
                border: "1px solid white",
                top: `${20 + i * 10}%`,
                left: `${20 + i * 5}%`,
                transform: "translate(-50%, -50%)",
              }}
            />
          ))}
        </div>

        <div className="relative text-center text-white">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.2)" }}>
              <TrendingUp size={24} color="white" />
            </div>
            <div className="text-left">
              <div className="font-black text-xl">UMKM Smart Growth OS</div>
              <div className="text-xs opacity-70">Platform Bisnis All-in-One</div>
            </div>
          </div>

          <h2 className="text-4xl font-black mb-4 leading-tight">
            Selamat Datang<br />Kembali! 👋
          </h2>
          <p className="text-lg opacity-80 mb-8 leading-relaxed">
            Bisnis Anda menunggu.<br />Login dan lihat perkembangan terbaru.
          </p>

          {/* Mini stats */}
          <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
            {[
              { label: "Pendapatan Hari Ini", value: "Rp 3.2jt" },
              { label: "Order Masuk", value: "24" },
              { label: "Stok Kritis", value: "2 produk" },
              { label: "Healthy Score", value: "82/100" },
            ].map((s) => (
              <div key={s.label} className="p-3 rounded-xl text-center" style={{ backgroundColor: "rgba(255,255,255,0.1)", backdropFilter: "blur(10px)" }}>
                <div className="text-xl font-black mb-0.5">{s.value}</div>
                <div className="text-xs opacity-70">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-8" style={{ backgroundColor: "#FAFBFC" }}>
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#0EA5A0" }}>
              <TrendingUp size={18} color="white" />
            </div>
            <span className="font-black text-sm" style={{ color: "#111827" }}>UMKM Smart Growth OS</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-black mb-2" style={{ color: "#111827" }}>Masuk ke Akun</h1>
            <p className="text-sm" style={{ color: "#9CA3AF" }}>
              Belum punya akun?{" "}
              <Link href="/" className="font-semibold hover:underline" style={{ color: "#0EA5A0" }}>
                Daftar gratis
              </Link>
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-lg text-sm bg-red-50 text-red-600 border border-red-200">
                {errorMsg}
              </div>
            )}
            <div>
              <label className="text-xs font-semibold mb-1.5 block" style={{ color: "#374151" }}>Email atau Nomor WhatsApp</label>
              <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl border transition-all focus-within:border-teal-400 bg-white" style={{ borderColor: "#E5E7EB" }}>
                <Mail size={16} style={{ color: "#9CA3AF" }} />
                <input
                  type="text"
                  placeholder="Masukkan email atau nomor WhatsApp"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 outline-none text-sm"
                  style={{ color: "#111827" }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold" style={{ color: "#374151" }}>Kata Sandi</label>
                <a href="#" className="text-xs font-semibold" style={{ color: "#0EA5A0" }}>Lupa kata sandi?</a>
              </div>
              <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl border transition-all focus-within:border-teal-400 bg-white" style={{ borderColor: "#E5E7EB" }}>
                <Lock size={16} style={{ color: "#9CA3AF" }} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 outline-none text-sm"
                  style={{ color: "#111827" }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ color: "#9CA3AF" }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl text-white font-bold text-sm transition-all hover:opacity-90 active:scale-98 disabled:opacity-70"
              style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}
            >
              {loading ? "Sedang masuk..." : "Masuk"}
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px" style={{ backgroundColor: "#E5E7EB" }} />
              <span className="text-xs" style={{ color: "#9CA3AF" }}>atau masuk dengan</span>
              <div className="flex-1 h-px" style={{ backgroundColor: "#E5E7EB" }} />
            </div>

            {[
              { label: "Google", icon: "G", color: "#EA4335" },
              { label: "Facebook", icon: "f", color: "#1877F2" },
            ].map((oauth) => (
              <button
                key={oauth.label}
                type="button"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border text-sm font-medium transition-all hover:bg-gray-50"
                style={{ borderColor: "#E5E7EB", color: "#374151" }}
              >
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-black" style={{ backgroundColor: oauth.color }}>
                  {oauth.icon}
                </span>
                Masuk dengan {oauth.label}
              </button>
            ))}
          </form>

          {/* Demo Button — prominent */}
          <div className="mt-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px" style={{ backgroundColor: "#E5E7EB" }} />
              <span className="text-xs font-medium" style={{ color: "#9CA3AF" }}>atau</span>
              <div className="flex-1 h-px" style={{ backgroundColor: "#E5E7EB" }} />
            </div>
            <Link
              href="/dashboard"
              className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl border-2 font-bold text-sm transition-all hover:shadow-lg"
              style={{ borderColor: "#0EA5A0", color: "#0EA5A0", backgroundColor: "#F0FFFE" }}
            >
              <span className="text-lg">🚀</span>
              Coba Demo — Buka Dashboard Langsung
            </Link>
            <p className="text-center text-xs mt-2" style={{ color: "#9CA3AF" }}>
              Tanpa daftar, tanpa login
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

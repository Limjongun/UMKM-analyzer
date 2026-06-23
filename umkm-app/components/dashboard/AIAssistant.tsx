"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, Sparkles } from "lucide-react";
import { aiChatMessages, quickQueries } from "@/lib/mock-data";

interface Message {
  id: number;
  role: "assistant" | "user";
  content: string;
}

const aiResponses: Record<string, string> = {
  "Produk mana yang harus saya push?": "Berdasarkan data penjualan 7 hari terakhir, saya rekomendasikan untuk push **Kopi Susu Gula Aren** 🚀\n\n• Trend naik 23% minggu ini\n• Margin terbaik di 42%\n• Potensi ROAS 4.2x jika ditambah iklan",
  "Kenapa penjualan turun 12% kemarin?": "Analisis saya menemukan 3 faktor utama:\n\n1. ⏰ **Waktu posting** — Anda tidak posting di jam 19-21 (peak hour)\n2. 💸 **Budget iklan** habis pukul 14.00\n3. 🌧️ Cuaca dan tren lokal menurun\n\nSaran: jadwalkan ulang konten di peak hour.",
  "Buatkan strategi jualan minggu ini": "Strategi minggu ini untuk bisnis Anda:\n\n📌 **Senin-Rabu**: Push Cold Brew Coffee (stok tinggi)\n📌 **Kamis-Jumat**: Promo Bundle 3in1 (margin 38%)\n📌 **Sabtu-Minggu**: Iklan Instagram Story Kopi Susu Gula Aren\n\n🎯 Target: +15% dari minggu lalu",
  "Berapa harga ideal untuk produk ini?": "Berdasarkan analisis kompetitor dan elastisitas harga:\n\n• Kopi Susu Gula Aren: **Rp 18.000–22.000** ✅ Optimal\n• Cold Brew: Bisa naik ke **Rp 28.000** (+12% margin)\n• Arabica 200g: Pertahankan di harga saat ini\n\nKenaikan harga 8% tidak berdampak signifikan pada konversi.",
};

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>(aiChatMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now(), role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply =
        aiResponses[text] ||
        "Saya sedang menganalisis data bisnis Anda... Berikan saya beberapa saat untuk memberikan rekomendasi terbaik! 🤔";
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", content: reply },
      ]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div
      className="bg-white rounded-2xl border flex flex-col"
      style={{
        borderColor: "#F0F0F0",
        boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
        height: "100%",
        minHeight: 400,
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 border-b"
        style={{ borderColor: "#F0F0F0" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}
          >
            <Bot size={16} color="white" />
          </div>
          <div>
            <div className="font-bold text-sm" style={{ color: "#111827" }}>
              AI Business Assistant
            </div>
          </div>
        </div>
        <span
          className="text-xs font-semibold px-2 py-1 rounded-full"
          style={{ backgroundColor: "#ECFDF5", color: "#10B981" }}
        >
          Beta
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" style={{ maxHeight: 280 }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className="max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line"
              style={
                msg.role === "assistant"
                  ? {
                      background: "linear-gradient(135deg, #0EA5A0, #0C8F8A)",
                      color: "white",
                      borderBottomLeftRadius: 6,
                    }
                  : {
                      backgroundColor: "#F3F4F6",
                      color: "#111827",
                      borderBottomRightRadius: 6,
                    }
              }
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div
              className="px-4 py-3 rounded-2xl flex gap-1 items-center"
              style={{ backgroundColor: "#F3F4F6" }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full animate-bounce"
                  style={{
                    backgroundColor: "#0EA5A0",
                    animationDelay: `${i * 0.15}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Queries */}
      <div className="px-4 pb-3 flex flex-wrap gap-1.5">
        {quickQueries.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            className="text-xs px-3 py-1.5 rounded-full border transition-all hover:border-teal-400 hover:bg-teal-50 flex items-center gap-1"
            style={{ borderColor: "#E5E7EB", color: "#6B7280" }}
          >
            <Sparkles size={10} style={{ color: "#0EA5A0" }} />
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div
        className="px-4 pb-4 flex items-center gap-2 border-t pt-3"
        style={{ borderColor: "#F0F0F0" }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
          placeholder="Tanya apa saja..."
          className="flex-1 text-sm px-4 py-2.5 rounded-xl border outline-none transition-all focus:border-teal-400"
          style={{ borderColor: "#E5E7EB", color: "#111827" }}
        />
        <button
          onClick={() => sendMessage(input)}
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:opacity-90 active:scale-95"
          style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}
        >
          <Send size={15} color="white" />
        </button>
      </div>
    </div>
  );
}

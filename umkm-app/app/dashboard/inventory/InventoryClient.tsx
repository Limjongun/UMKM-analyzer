"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import { formatRupiahShort } from "@/lib/utils";
import {
  Package, Search, Plus, ArrowUpRight, ArrowDownRight,
  AlertTriangle, CheckCircle2, XCircle, Clock, X
} from "lucide-react";
import Topbar from "@/components/dashboard/Topbar";

export default function InventoryClient() {
  const [items, setItems] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"stok" | "riwayat">("stok");
  
  // Restock Modal
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [formType, setFormType] = useState<"IN" | "OUT">("IN");
  const [formQty, setFormQty] = useState(1);
  const [formNotes, setFormNotes] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, histRes] = await Promise.all([
        fetchWithAuth("http://localhost:4000/api/inventory"),
        fetchWithAuth("http://localhost:4000/api/inventory/history"),
      ]);
      setItems(await invRes.json());
      setHistory(await histRes.json());
    } catch (err) {
      console.error("Gagal fetch inventory", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    try {
      await fetchWithAuth("http://localhost:4000/api/inventory/movement", {
        method: "POST",
        body: JSON.stringify({
          productId: selectedItem.productId,
          variantId: selectedItem.variantId,
          type: formType,
          quantity: Number(formQty),
          reference: "Penyesuaian Manual",
          notes: formNotes,
        }),
      });
      setShowRestockModal(false);
      setFormQty(1);
      setFormNotes("");
      setSelectedItem(null);
      fetchData();
    } catch (err) {
      alert("Gagal memperbarui stok");
    }
  };

  const getStatus = (stock: number, minStock: number) => {
    if (stock <= 0) return { label: "Habis", bg: "#FEE2E2", text: "#DC2626" };
    if (stock <= minStock) return { label: "Kritis", bg: "#FEF3C7", text: "#D97706" };
    return { label: "Aman", bg: "#D1FAE5", text: "#059669" };
  };

  const almostOutCount = items.filter(i => i.stock > 0 && i.stock <= i.minStock).length;
  const outOfStockCount = items.filter(i => i.stock <= 0).length;

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Inventory" subtitle="Manajemen stok produk dan riwayat pergerakan" />
      <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>

        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
            <div className="text-3xl font-black mb-1" style={{ color: "#0EA5A0" }}>{items.length}</div>
            <div className="text-xs font-medium text-gray-500">Total SKU</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
            <div className="text-3xl font-black mb-1 text-amber-500">{almostOutCount}</div>
            <div className="text-xs font-medium text-gray-500">Stok Menipis</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
            <div className="text-3xl font-black mb-1 text-red-500">{outOfStockCount}</div>
            <div className="text-xs font-medium text-gray-500">Stok Habis</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "#F0F0F0" }}>
          {/* Tabs */}
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#F3F4F6" }}>
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab("stok")}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "stok" ? "bg-white shadow text-gray-900" : "text-gray-500"}`}
              >
                Stok Real-time
              </button>
              <button
                onClick={() => setActiveTab("riwayat")}
                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "riwayat" ? "bg-white shadow text-gray-900" : "text-gray-500"}`}
              >
                Riwayat Pergerakan
              </button>
            </div>
          </div>

          {/* Table Stok */}
          {activeTab === "stok" && (
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: "#F9FAFB" }}>
                  {["Nama Produk / Varian", "SKU", "Kategori", "Stok", "Min. Stok", "Status", "Aksi"].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-bold tracking-wider uppercase" style={{ color: "#9CA3AF" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "#F3F4F6" }}>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-10 text-gray-400 text-sm">Memuat data...</td></tr>
                ) : items.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-gray-400 text-sm">Belum ada data inventory</td></tr>
                ) : (
                  items.map((item) => {
                    const st = getStatus(item.stock, item.minStock);
                    const pct = Math.min((item.stock / (item.minStock * 5)) * 100, 100);
                    return (
                      <tr key={item.id} className="hover:bg-gray-50 transition">
                        <td className="px-5 py-4 text-sm font-bold text-gray-900">{item.name}</td>
                        <td className="px-5 py-4 text-xs font-mono text-gray-500">{item.sku}</td>
                        <td className="px-5 py-4 text-xs text-gray-500">{item.category}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-gray-900 w-8">{item.stock}</span>
                            <div className="w-16 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: st.text }} />
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs text-gray-500">{item.minStock}</td>
                        <td className="px-5 py-4">
                          <span className="text-[10px] font-bold px-2 py-1 rounded-lg" style={{ backgroundColor: st.bg, color: st.text }}>
                            {st.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => { setSelectedItem(item); setShowRestockModal(true); }}
                            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-teal-50 text-teal-600 hover:bg-teal-100 transition"
                          >
                            Sesuaikan Stok
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}

          {/* Table Riwayat */}
          {activeTab === "riwayat" && (
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: "#F9FAFB" }}>
                  {["Tanggal", "Tipe", "Produk / Varian", "Qty", "Referensi", "Catatan"].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-bold tracking-wider uppercase" style={{ color: "#9CA3AF" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "#F3F4F6" }}>
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400 text-sm">Memuat riwayat...</td></tr>
                ) : history.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400 text-sm">Belum ada riwayat pergerakan</td></tr>
                ) : (
                  history.map((h) => {
                    const isOut = h.type === "OUT";
                    const pName = h.product?.name + (h.variant?.name ? ` - ${h.variant?.name}` : "");
                    return (
                      <tr key={h.id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 text-xs text-gray-500">
                          {new Date(h.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                        </td>
                        <td className="px-5 py-3">
                          <span className={`flex w-fit items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md ${isOut ? "bg-red-50 text-red-500" : "bg-emerald-50 text-emerald-600"}`}>
                            {isOut ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                            {isOut ? "KELUAR" : "MASUK"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-sm font-semibold text-gray-900">{pName}</td>
                        <td className="px-5 py-3 text-sm font-black" style={{ color: isOut ? "#EF4444" : "#10B981" }}>
                          {isOut ? "-" : "+"}{h.quantity}
                        </td>
                        <td className="px-5 py-3 text-xs text-gray-600">{h.reference || "-"}</td>
                        <td className="px-5 py-3 text-xs text-gray-500 italic">{h.notes || "-"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Restock Modal */}
      {showRestockModal && selectedItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gray-50">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Penyesuaian Stok</h2>
                <p className="text-xs text-gray-500 mt-0.5">{selectedItem.name}</p>
              </div>
              <button onClick={() => setShowRestockModal(false)} className="text-gray-400 hover:text-gray-700 p-1.5 rounded-xl hover:bg-white border border-transparent hover:border-gray-200 transition">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRestock} className="p-5 space-y-4">
              <div className="flex bg-gray-100 p-1 rounded-xl">
                <button type="button" onClick={() => setFormType("IN")} className={`flex-1 flex justify-center items-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${formType === "IN" ? "bg-white text-emerald-600 shadow" : "text-gray-500"}`}>
                  <ArrowDownRight size={16} /> Stok Masuk
                </button>
                <button type="button" onClick={() => setFormType("OUT")} className={`flex-1 flex justify-center items-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${formType === "OUT" ? "bg-white text-red-500 shadow" : "text-gray-500"}`}>
                  <ArrowUpRight size={16} /> Stok Keluar
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 block mb-1">Kuantitas</label>
                <input required type="number" min="1" value={formQty} onChange={(e) => setFormQty(Number(e.target.value))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-black focus:outline-none focus:border-[#0EA5A0]" />
              </div>
              
              <div>
                <label className="text-xs font-bold text-gray-500 block mb-1">Catatan</label>
                <input type="text" value={formNotes} onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Opsional (misal: Barang rusak, retur)"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full bg-[#0EA5A0] text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-teal-500/30 hover:bg-teal-700 transition">
                  Simpan Penyesuaian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

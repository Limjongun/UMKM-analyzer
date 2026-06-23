"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import { formatRupiahShort } from "@/lib/utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Plus, X, Trash2, Check, ChevronRight, Package, User, Phone,
  MapPin, FileText, Clock, Truck, CheckCircle2, XCircle, AlertCircle, History, Zap, Download
} from "lucide-react";
import Topbar from "@/components/dashboard/Topbar";

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string; icon: any }> = {
  PENDING:     { label: "Pending",     bg: "#F3F4F6", text: "#6B7280", border: "#E5E7EB", icon: Clock },
  DIPROSES:    { label: "Diproses",    bg: "#FEF3C7", text: "#D97706", border: "#FDE68A", icon: AlertCircle },
  DIKIRIM:     { label: "Dikirim",     bg: "#DBEAFE", text: "#2563EB", border: "#BFDBFE", icon: Truck },
  SELESAI:     { label: "Selesai",     bg: "#D1FAE5", text: "#059669", border: "#A7F3D0", icon: CheckCircle2 },
  DIBATALKAN:  { label: "Dibatalkan",  bg: "#FEE2E2", text: "#DC2626", border: "#FECACA", icon: XCircle },
};

// For digital products: skip DIKIRIM step
const STATUS_FLOW_DIGITAL = ["PENDING", "DIPROSES", "SELESAI"];
const STATUS_FLOW_FISIK   = ["PENDING", "DIPROSES", "DIKIRIM", "SELESAI"];

export default function PesananClient() {
  const [orders, setOrders] = useState<any[]>([]);
  const [inventoryItems, setInventoryItems] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [summary, setSummary] = useState({ total: 0, pending: 0, diproses: 0, dikirim: 0, selesai: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"aktif" | "history">("aktif");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [formCustomer, setFormCustomer] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formIsDigital, setFormIsDigital] = useState(false);
  const [formCampaignId, setFormCampaignId] = useState("");
  const [formItems, setFormItems] = useState([{ productId: "", variantId: "", productName: "", variantName: "", quantity: 1, unitPrice: 0 }]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersRes, sumRes, invRes, adsRes] = await Promise.all([
        fetchWithAuth("http://localhost:4000/api/orders"),
        fetchWithAuth("http://localhost:4000/api/orders/summary"),
        fetchWithAuth("http://localhost:4000/api/inventory"),
        fetchWithAuth("http://localhost:4000/api/ads"),
      ]);
      setOrders(await ordersRes.json());
      setSummary(await sumRes.json());
      setInventoryItems(await invRes.json());
      setCampaigns(await adsRes.json());
    } catch (err) {
      console.error("Gagal fetch orders", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchWithAuth("http://localhost:4000/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customerName: formCustomer,
          customerPhone: formPhone,
          customerAddress: formAddress,
          notes: formNotes,
          isDigital: formIsDigital,
          adCampaignId: formCampaignId || undefined,
          items: formItems,
        }),
      });
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (err) {
      alert("Gagal membuat pesanan.");
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await fetchWithAuth(`http://localhost:4000/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      fetchData();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev: any) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert("Gagal mengubah status.");
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!confirm("Yakin hapus pesanan ini?")) return;
    try {
      await fetchWithAuth(`http://localhost:4000/api/orders/${orderId}`, { method: "DELETE" });
      setSelectedOrder(null);
      fetchData();
    } catch (err) {
      alert("Gagal menghapus pesanan.");
    }
  };

  const resetForm = () => {
    setFormCustomer(""); setFormPhone(""); setFormAddress(""); setFormNotes("");
    setFormIsDigital(false); setFormCampaignId("");
    setFormItems([{ productId: "", variantId: "", productName: "", variantName: "", quantity: 1, unitPrice: 0 }]);
  };

  const addItem = () => setFormItems([...formItems, { productId: "", variantId: "", productName: "", variantName: "", quantity: 1, unitPrice: 0 }]);
  const removeItem = (i: number) => setFormItems(formItems.filter((_, idx) => idx !== i));
  const updateItem = (i: number, key: string, val: any) => {
    const items = [...formItems]; items[i] = { ...items[i], [key]: val }; setFormItems(items);
  };
  
  const handleSelectInventory = (i: number, invId: string) => {
    const inv = inventoryItems.find(item => item.id === invId);
    if (inv) {
      const items = [...formItems];
      const isVariant = inv.variantId !== null;
      items[i] = {
        ...items[i],
        productId: inv.productId,
        variantId: inv.variantId || "",
        productName: isVariant ? inv.name.split(" - ")[0] : inv.name,
        variantName: isVariant ? inv.name.split(" - ")[1] : "",
        unitPrice: inv.price,
        // Optional: you can store max stock here to validate qty
      };
      setFormItems(items);
    }
  };

  const downloadInvoice = (order: any) => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.setTextColor(14, 165, 160);
    doc.text("INVOICE", 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text(`No. Invoice : ${order.invoiceNo}`, 14, 30);
    doc.text(`Tanggal     : ${new Date(order.createdAt).toLocaleDateString("id-ID", { dateStyle: "long" })}`, 14, 35);
    doc.text(`Status      : ${order.status}`, 14, 40);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("Kepada Yth:", 14, 55);
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text(order.customerName, 14, 62);
    if (order.customerPhone) doc.text(order.customerPhone, 14, 67);
    if (!order.isDigital && order.customerAddress) {
      const splitAddress = doc.splitTextToSize(order.customerAddress, 80);
      doc.text(splitAddress, 14, 72);
    }
    
    const tableData = order.items.map((item: any) => [
      item.productName + (item.variantName ? ` (${item.variantName})` : ""),
      item.quantity,
      `Rp ${item.unitPrice.toLocaleString("id-ID")}`,
      `Rp ${item.subtotal.toLocaleString("id-ID")}`
    ]);

    autoTable(doc, {
      startY: 85,
      head: [['Deskripsi Produk', 'Qty', 'Harga Satuan', 'Subtotal']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [14, 165, 160] }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 85;
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("Total Pembayaran:", 120, finalY + 15);
    doc.setFontSize(14);
    doc.setTextColor(14, 165, 160);
    doc.text(`Rp ${order.totalAmount.toLocaleString("id-ID")}`, 160, finalY + 15);
    
    doc.save(`Invoice_${order.invoiceNo}.pdf`);
  };

  const formTotal = formItems.reduce((sum, it) => sum + (Number(it.unitPrice) * Number(it.quantity)), 0);

  const activeOrders = orders.filter(o => !["SELESAI", "DIBATALKAN"].includes(o.status));
  const historyOrders = orders.filter(o => ["SELESAI", "DIBATALKAN"].includes(o.status));

  return (
    <div className="flex flex-col h-full">
      <Topbar title="Pesanan" subtitle="Kelola dan pantau semua pesanan masuk" />
      <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>

        {/* KPI Cards */}
        <div className="grid grid-cols-5 gap-4">
          {[
            { label: "Total Pesanan", value: summary.total, color: "#0EA5A0", bg: "#E0F5F4" },
            { label: "Pending", value: summary.pending, color: "#6B7280", bg: "#F3F4F6" },
            { label: "Diproses", value: summary.diproses, color: "#D97706", bg: "#FEF3C7" },
            { label: "Dikirim", value: summary.dikirim, color: "#2563EB", bg: "#DBEAFE" },
            { label: "Selesai", value: summary.selesai, color: "#059669", bg: "#D1FAE5" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
              <div className="text-3xl font-black mb-1" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs font-medium" style={{ color: "#9CA3AF" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-5 items-start">
          {/* Order List Panel */}
          <div className="flex-1 bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "#F0F0F0" }}>
            {/* Tabs + Add Button */}
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "#F3F4F6" }}>
              <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab("aktif")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "aktif" ? "bg-white shadow text-gray-900" : "text-gray-500"}`}
                >
                  Aktif <span className={`ml-1 text-xs font-bold px-1.5 py-0.5 rounded-full ${activeTab === "aktif" ? "bg-teal-50 text-[#0EA5A0]" : "bg-gray-200 text-gray-500"}`}>{activeOrders.length}</span>
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${activeTab === "history" ? "bg-white shadow text-gray-900" : "text-gray-500"}`}
                >
                  <History size={14} /> Riwayat <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${activeTab === "history" ? "bg-gray-100 text-gray-600" : "bg-gray-200 text-gray-500"}`}>{historyOrders.length}</span>
                </button>
              </div>
              <button
                onClick={() => { resetForm(); setShowAddModal(true); }}
                className="flex items-center gap-2 bg-[#0EA5A0] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-teal-700 transition"
              >
                <Plus size={16} /> Tambah Pesanan
              </button>
            </div>

            {/* Order Table */}
            {loading ? (
              <div className="text-center py-16 text-gray-400 text-sm">Memuat pesanan...</div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: "#F9FAFB" }}>
                    {["Invoice", "Pelanggan", "Item", "Total", "Status", "Tanggal", "Aksi"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-[11px] font-bold uppercase tracking-wider" style={{ color: "#9CA3AF" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "#F3F4F6" }}>
                  {(activeTab === "aktif" ? activeOrders : historyOrders).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-16 text-gray-400 text-sm">
                        {activeTab === "aktif" ? "Tidak ada pesanan aktif." : "Belum ada riwayat pesanan."}
                      </td>
                    </tr>
                  ) : (
                    (activeTab === "aktif" ? activeOrders : historyOrders).map((o) => {
                      const sc = STATUS_CONFIG[o.status] || STATUS_CONFIG.PENDING;
                      const StatusIcon = sc.icon;
                      return (
                        <tr
                          key={o.id}
                          onClick={() => setSelectedOrder(o)}
                          className={`cursor-pointer hover:bg-teal-50/30 transition-all ${selectedOrder?.id === o.id ? "bg-teal-50/50" : ""}`}
                        >
                          <td className="px-4 py-3 text-sm font-bold" style={{ color: "#0EA5A0" }}>{o.invoiceNo}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-800">{o.customerName}</td>
                          <td className="px-4 py-3 text-xs text-gray-500">{o.items?.length || 0} produk</td>
                          <td className="px-4 py-3 text-sm font-bold text-gray-900">{formatRupiahShort(o.totalAmount)}</td>
                          <td className="px-4 py-3">
                            <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full w-fit"
                              style={{ backgroundColor: sc.bg, color: sc.text, border: `1px solid ${sc.border}` }}>
                              <StatusIcon size={11} /> {sc.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-400">
                            {new Date(o.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "2-digit" })}
                          </td>
                          <td className="px-4 py-3">
                            <button className="text-gray-400 hover:text-teal-600 transition">
                              <ChevronRight size={18} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Order Detail Panel */}
          {selectedOrder && (
            <div className="w-80 bg-white rounded-2xl border overflow-hidden flex-shrink-0 shadow-sm" style={{ borderColor: "#F0F0F0" }}>
              {/* Detail Header */}
              <div className="px-5 py-4 border-b flex justify-between items-center" style={{ borderColor: "#F3F4F6" }}>
                <div>
                  <div className="font-bold text-sm text-gray-900">{selectedOrder.invoiceNo}</div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {new Date(selectedOrder.createdAt).toLocaleDateString("id-ID", { dateStyle: "long" })}
                  </div>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4 overflow-y-auto max-h-[calc(100vh-300px)]">
                {/* Status Flow */}
                {!["SELESAI", "DIBATALKAN"].includes(selectedOrder.status) && (
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Update Status</div>
                    <div className="flex gap-1">
                      {(selectedOrder.isDigital ? STATUS_FLOW_DIGITAL : STATUS_FLOW_FISIK).map((s, i) => {
                        const sc = STATUS_CONFIG[s];
                        const flow = selectedOrder.isDigital ? STATUS_FLOW_DIGITAL : STATUS_FLOW_FISIK;
                        const currentIdx = flow.indexOf(selectedOrder.status);
                        const isActive = s === selectedOrder.status;
                        const isDone = i < currentIdx;
                        const isNext = i === currentIdx + 1;
                        return (
                          <button
                            key={s}
                            onClick={() => isNext && handleStatusChange(selectedOrder.id, s)}
                            disabled={!isNext}
                            className={`flex-1 text-[10px] font-bold py-1.5 rounded-lg transition-all border ${
                              isActive ? "text-white border-transparent shadow-sm" :
                              isDone ? "text-gray-400 border-gray-200 bg-gray-50" :
                              isNext ? "text-white border-transparent cursor-pointer hover:opacity-90 shadow-sm" :
                              "text-gray-300 border-gray-100 bg-white cursor-not-allowed"
                            }`}
                            style={{
                              backgroundColor: isActive || isDone || isNext ? (isDone ? undefined : sc.text) : undefined,
                              opacity: isDone ? 0.6 : 1,
                            }}
                          >
                            {isDone ? "✓" : sc.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStatusChange(selectedOrder.id, "SELESAI")}
                        className="flex-1 text-[10px] font-bold py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100 transition shadow-sm"
                      >
                        ✓ Tandai Selesai
                      </button>
                      <button
                        onClick={() => handleStatusChange(selectedOrder.id, "DIBATALKAN")}
                        className="flex-1 text-[10px] font-bold py-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition"
                      >
                        ✕ Batalkan
                      </button>
                    </div>
                  </div>
                )}

                {/* Status Badge if done */}
                {["SELESAI", "DIBATALKAN"].includes(selectedOrder.status) && (
                  <div className="p-3 rounded-xl text-center text-sm font-bold"
                    style={{ backgroundColor: STATUS_CONFIG[selectedOrder.status].bg, color: STATUS_CONFIG[selectedOrder.status].text }}>
                    Pesanan {STATUS_CONFIG[selectedOrder.status].label}
                  </div>
                )}

                {/* Customer Info */}
                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Info Pelanggan</div>
                  <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <User size={14} className="text-gray-400 flex-shrink-0" />
                      <span className="font-semibold text-gray-800">{selectedOrder.customerName}</span>
                    </div>
                    {selectedOrder.customerPhone && (
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Phone size={12} className="text-gray-400 flex-shrink-0" />
                        <span>{selectedOrder.customerPhone}</span>
                      </div>
                    )}
                    {selectedOrder.customerAddress && (
                      <div className="flex items-start gap-2 text-xs text-gray-500">
                        <MapPin size={12} className="text-gray-400 mt-0.5 flex-shrink-0" />
                        <span>{selectedOrder.customerAddress}</span>
                      </div>
                    )}
                    {selectedOrder.notes && (
                      <div className="flex items-start gap-2 text-xs text-gray-500">
                        <FileText size={12} className="text-gray-400 mt-0.5 flex-shrink-0" />
                        <span className="italic">{selectedOrder.notes}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Item Pesanan</div>
                  <div className="space-y-2">
                    {selectedOrder.items?.map((item: any) => (
                      <div key={item.id} className="flex justify-between items-start bg-gray-50 rounded-xl p-3">
                        <div className="flex items-start gap-2">
                          <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center border border-gray-200 flex-shrink-0 mt-0.5">
                            <Package size={13} className="text-gray-400" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-gray-800">{item.productName}</div>
                            {item.variantName && <div className="text-[10px] text-gray-400">{item.variantName}</div>}
                            <div className="text-[10px] text-gray-400 mt-0.5">{item.quantity}x @ {formatRupiahShort(item.unitPrice)}</div>
                          </div>
                        </div>
                        <div className="text-xs font-bold text-gray-800 flex-shrink-0 ml-2">{formatRupiahShort(item.subtotal)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                  <span className="font-bold text-sm text-gray-700">Total</span>
                  <span className="font-black text-lg" style={{ color: "#0EA5A0" }}>{formatRupiahShort(selectedOrder.totalAmount)}</span>
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <button
                    onClick={() => downloadInvoice(selectedOrder)}
                    className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition"
                  >
                    <Download size={14} /> Download Invoice PDF
                  </button>
                </div>

                {/* Actions */}
                {!["SELESAI"].includes(selectedOrder.status) && (
                  <button
                    onClick={() => handleDelete(selectedOrder.id)}
                    className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 rounded-xl border border-red-100 transition"
                  >
                    <Trash2 size={14} /> Hapus Pesanan
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Order Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Tambah Pesanan Baru</h2>
                <p className="text-xs text-gray-400 mt-0.5">Isi detail pesanan dari pelanggan</p>
              </div>
              <div className="flex items-center gap-3">
                {/* Digital Product Toggle */}
                <button
                  type="button"
                  onClick={() => { setFormIsDigital(!formIsDigital); setFormAddress(""); }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                    formIsDigital
                      ? "bg-purple-50 text-purple-600 border-purple-200 shadow-sm"
                      : "bg-gray-50 text-gray-400 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className={`relative w-8 h-4 rounded-full transition-all ${
                    formIsDigital ? "bg-purple-500" : "bg-gray-300"
                  }`}>
                    <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all ${
                      formIsDigital ? "left-4.5 translate-x-0" : "left-0.5"
                    }`} style={{ left: formIsDigital ? "18px" : "2px" }} />
                  </div>
                  <Zap size={12} />
                  Produk Digital
                </button>
                <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100">
                  <X size={20} />
                </button>
              </div>
            </div>

            <form onSubmit={handleAddOrder} className="p-6 space-y-5">
              {/* Customer Section */}
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Info Pelanggan</div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-1">Nama Pelanggan <span className="text-red-500">*</span></label>
                    <input required type="text" value={formCustomer} onChange={(e) => setFormCustomer(e.target.value)}
                      placeholder="Masukkan nama pelanggan" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0] focus:ring-1 focus:ring-[#0EA5A0]/30" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-1">No. HP</label>
                    <input type="text" value={formPhone} onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="08xx-xxxx-xxxx" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-1">Catatan</label>
                    <input type="text" value={formNotes} onChange={(e) => setFormNotes(e.target.value)}
                      placeholder="Catatan opsional" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-700 block mb-1">Sumber Pesanan (Kampanye Iklan)</label>
                    <select value={formCampaignId} onChange={(e) => setFormCampaignId(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0] bg-white">
                      <option value="">-- Organik / Tidak dari iklan --</option>
                      {campaigns.filter(c => c.status === "ACTIVE").map(c => (
                        <option key={c.id} value={c.id}>{c.platform} - {c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Conditional: Address only for non-digital */}
                  {!formIsDigital && (
                    <div className="col-span-2">
                      <label className="text-sm font-medium text-gray-700 block mb-1">Alamat Pengiriman</label>
                      <input type="text" value={formAddress} onChange={(e) => setFormAddress(e.target.value)}
                        placeholder="Alamat lengkap (opsional)" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                    </div>
                  )}

                  {/* Digital notice banner */}
                  {formIsDigital && (
                    <div className="col-span-2 bg-purple-50 border border-purple-100 rounded-xl px-4 py-3 flex items-center gap-3">
                      <Zap size={16} className="text-purple-500 flex-shrink-0" />
                      <p className="text-xs text-purple-700 font-medium">Produk digital — pengiriman fisik tidak diperlukan. Status pesanan langsung loncat dari Diproses ke Selesai.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Items Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Item Pesanan</div>
                  <button type="button" onClick={addItem}
                    className="flex items-center gap-1 text-xs bg-teal-50 text-[#0EA5A0] px-3 py-1.5 rounded-lg font-semibold hover:bg-teal-100 transition">
                    <Plus size={13} /> Tambah Item
                  </button>
                </div>
                <div className="space-y-3">
                  {formItems.map((item, i) => (
                    <div key={i} className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-xs font-bold text-gray-500">Item #{i + 1}</span>
                        {formItems.length > 1 && (
                          <button type="button" onClick={() => removeItem(i)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="col-span-2">
                          <label className="text-[11px] font-medium text-gray-500 block mb-1">Pilih Produk *</label>
                          <select 
                            required 
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0] bg-white"
                            onChange={(e) => handleSelectInventory(i, e.target.value)}
                            value={item.variantId || item.productId || ""}
                          >
                            <option value="" disabled>-- Pilih dari Inventory --</option>
                            {inventoryItems.map((inv) => (
                              <option key={inv.id} value={inv.id} disabled={!formIsDigital && inv.stock <= 0}>
                                {inv.name} {!formIsDigital ? `(Stok: ${inv.stock})` : ""} - Rp {inv.price.toLocaleString("id-ID")}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-gray-500 block mb-1">Qty *</label>
                          <input required type="number" min="1" value={item.quantity} onChange={(e) => updateItem(i, "quantity", Number(e.target.value))}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0] bg-white" />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-gray-500 block mb-1">Harga Satuan (Rp) *</label>
                          <input required type="number" min="0" value={item.unitPrice} onChange={(e) => updateItem(i, "unitPrice", Number(e.target.value))}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0] bg-white" />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-gray-500 block mb-1">Subtotal</label>
                          <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-bold text-gray-700">
                            {formatRupiahShort(item.unitPrice * item.quantity)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total + Submit */}
              <div className="bg-gradient-to-r from-[#0EA5A0] to-blue-500 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs text-white/70 font-medium mb-1">Total Pembayaran</div>
                  <div className="text-2xl font-black text-white">{formatRupiahShort(formTotal)}</div>
                </div>
                <button type="submit"
                  className="flex items-center gap-2 bg-white text-[#0EA5A0] px-6 py-3 rounded-xl font-bold text-sm hover:bg-teal-50 transition shadow-lg">
                  <Check size={16} /> Buat Pesanan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

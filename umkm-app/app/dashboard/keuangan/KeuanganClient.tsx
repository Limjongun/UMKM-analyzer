"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { formatRupiahShort } from "@/lib/utils";
import { fetchWithAuth } from "@/lib/api";
import { TrendingUp, TrendingDown, Plus, Download, Wallet, ArrowUpRight, ArrowDownRight, X, Trash2, Clock, Check, AlertCircle } from "lucide-react";

export default function KeuanganClient() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [cashflowData, setCashflowData] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<any>({ incomeByCategory: [], expenseByCategory: [], statusDistribution: [] });
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, netProfit: 0, totalReceivables: 0, totalDebts: 0 });
  const [mismatchData, setMismatchData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  // Form state
  const [formType, setFormType] = useState("INCOME");
  const [formStatus, setFormStatus] = useState("LUNAS");
  const [formAmount, setFormAmount] = useState("");
  const [formCategory, setFormCategory] = useState("Penjualan");
  const [formDesc, setFormDesc] = useState("");
  const [formDueDate, setFormDueDate] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [txRes, sumRes, cashflowRes, distRes, mismatchRes] = await Promise.all([
        fetchWithAuth("http://localhost:4000/api/transactions"),
        fetchWithAuth("http://localhost:4000/api/dashboard/summary"),
        fetchWithAuth("http://localhost:4000/api/transactions/cashflow"),
        fetchWithAuth("http://localhost:4000/api/transactions/distribution"),
        fetchWithAuth("http://localhost:4000/api/transactions/mismatch-check")
      ]);
      setTransactions(await txRes.json());
      setSummary(await sumRes.json());
      setCashflowData(await cashflowRes.json());
      setDistribution(await distRes.json());
      setMismatchData(await mismatchRes.json());
    } catch (err) {
      console.error("Gagal mengambil data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchWithAuth("http://localhost:4000/api/transactions", {
        method: "POST",
        body: JSON.stringify({
          type: formType,
          status: formStatus,
          amount: Number(formAmount),
          category: formCategory,
          description: formDesc,
          dueDate: formDueDate ? formDueDate : undefined,
        })
      });
      setShowModal(false);
      setFormAmount("");
      setFormDesc("");
      setFormDueDate("");
      fetchData(); // Reload data
    } catch (err) {
      console.error("Gagal menambah transaksi", err);
      alert("Gagal menambah transaksi!");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus transaksi ini?")) return;
    try {
      await fetchWithAuth(`http://localhost:4000/api/transactions/${id}`, { method: "DELETE" });
      fetchData();
    } catch (err) {
      alert("Gagal menghapus transaksi");
    }
  };

  const handleMarkAsPaid = async (id: string) => {
    try {
      await fetchWithAuth(`http://localhost:4000/api/transactions/${id}`, { 
        method: "PATCH",
        body: JSON.stringify({ status: "LUNAS" }) 
      });
      fetchData();
    } catch (err) {
      alert("Gagal memperbarui status transaksi");
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
      {/* Mismatch Alert Banner */}
      {mismatchData && mismatchData.isMismatch && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm">
          <div className="text-red-500 mt-0.5"><AlertCircle size={20} /></div>
          <div className="flex-1">
            <h4 className="text-red-800 font-bold text-sm">Deteksi Selisih (Mismatch): Pendapatan Produk vs Arus Kas</h4>
            <p className="text-red-600 text-xs mt-1 leading-relaxed">
              Sistem mendeteksi bahwa total pendapatan dari barang yang terjual (<b>{formatRupiahShort(mismatchData.totalProductRevenue)}</b>) 
              lebih besar dari total transaksi Pemasukan (Lunas) yang Anda catat di arus kas (<b>{formatRupiahShort(mismatchData.totalIncome)}</b>).
            </p>
            {mismatchData.unaccountedMismatch > 0 && (
              <p className="text-red-700 text-xs mt-2 font-medium">
                Terdapat uang senilai <b>{formatRupiahShort(mismatchData.unaccountedMismatch)}</b> yang belum tercatat sama sekali di buku kas. Harap segera tambahkan transaksi!
              </p>
            )}
            {mismatchData.accountedByPending > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 p-2.5 rounded-xl mt-3 flex gap-2 items-start">
                <span className="text-lg">💡</span>
                <p className="text-yellow-800 text-xs font-medium leading-relaxed">
                  Sebagian selisih senilai <b>{formatRupiahShort(mismatchData.accountedByPending)}</b> sudah tercatat di sistem sebagai <b>Piutang Pelanggan (Belum Lunas)</b>. Jangan lupa tandai lunas jika pelanggan sudah membayar.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Pemasukan Lunas", value: formatRupiahShort(summary.totalIncome), change: "Bulan ini", positive: true, icon: <ArrowUpRight size={18} />, color: "#10B981", bg: "#D1FAE5" },
          { label: "Pengeluaran Lunas", value: formatRupiahShort(summary.totalExpense), change: "Bulan ini", positive: false, icon: <ArrowDownRight size={18} />, color: "#EF4444", bg: "#FEE2E2" },
          { label: "Laba Bersih", value: formatRupiahShort(summary.netProfit), change: "Realtime", positive: summary.netProfit >= 0, icon: <TrendingUp size={18} />, color: "#0EA5A0", bg: "#E0F5F4" },
          { label: "Piutang (Belum Dibayar)", value: formatRupiahShort(summary.totalReceivables || 0), change: "Menunggu", positive: true, icon: <Clock size={18} />, color: "#F59E0B", bg: "#FEF3C7" },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: k.bg, color: k.color }}>
                {k.icon}
              </div>
              <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ backgroundColor: k.positive ? "#D1FAE5" : "#FEF3C7", color: k.positive ? "#10B981" : "#F59E0B" }}>
                {k.change}
              </span>
            </div>
            <div className="text-xs" style={{ color: "#9CA3AF" }}>{k.label}</div>
            <div className="text-2xl font-bold mt-1" style={{ color: "#111827" }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Cashflow Chart */}
      <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-base" style={{ color: "#111827" }}>Arus Kas Bulanan (Lunas)</h3>
            <p className="text-xs mt-0.5" style={{ color: "#9CA3AF" }}>Pemasukan vs Pengeluaran historis</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowModal(true)} className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-white transition-all hover:opacity-90" style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}>
              <Plus size={13} /> Catat Transaksi
            </button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={cashflowData.length ? cashflowData : [{ bulan: "Belum ada data", pemasukan: 0, pengeluaran: 0 }]} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
            <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000000}jt`} width={40} />
            <Tooltip formatter={(v: number) => formatRupiahShort(v)} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="pemasukan" name="Pemasukan" fill="#0EA5A0" radius={[6, 6, 0, 0]} />
            <Bar dataKey="pengeluaran" name="Pengeluaran" fill="#FCA5A5" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Distribution Pie Charts */}
      <div className="grid grid-cols-3 gap-4">
        {/* Income Distribution */}
        <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
          <h3 className="font-bold text-sm mb-4" style={{ color: "#111827" }}>Distribusi Pemasukan</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={distribution.incomeByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={70} stroke="none">
                {distribution.incomeByCategory.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={["#0EA5A0", "#10B981", "#3B82F6", "#8B5CF6"][index % 4]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatRupiahShort(value)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Expense Distribution */}
        <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
          <h3 className="font-bold text-sm mb-4" style={{ color: "#111827" }}>Distribusi Pengeluaran</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={distribution.expenseByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={70} stroke="none">
                {distribution.expenseByCategory.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={["#F43F5E", "#F97316", "#EAB308", "#A855F7"][index % 4]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatRupiahShort(value)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
          <h3 className="font-bold text-sm mb-4" style={{ color: "#111827" }}>Status Transaksi (Lunas vs Pending)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={distribution.statusDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={70} stroke="none">
                {distribution.statusDistribution.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.name === "Lunas" ? "#10B981" : "#F59E0B"} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatRupiahShort(value)} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
        <h3 className="font-bold text-base mb-4" style={{ color: "#111827" }}>Transaksi Terbaru</h3>
        <div className="space-y-2">
          {loading ? (
            <div className="text-center py-4 text-gray-500 text-sm">Memuat transaksi...</div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-4 text-gray-500 text-sm">Belum ada transaksi.</div>
          ) : transactions.map((t) => {
            const isPositive = t.type === "INCOME" || t.type === "RECEIVABLE";
            return (
              <div key={t.id} className="flex items-center gap-4 p-3 rounded-xl border transition-all hover:bg-gray-50 group" style={{ borderColor: "#F3F4F6" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: isPositive ? "#D1FAE5" : "#FEE2E2" }}>
                  {isPositive ? <ArrowUpRight size={16} style={{ color: "#10B981" }} /> : <ArrowDownRight size={16} style={{ color: "#EF4444" }} />}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold flex items-center gap-2" style={{ color: "#111827" }}>
                    {t.description}
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${t.status === "LUNAS" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                      {t.status}
                    </span>
                  </div>
                  <div className="text-xs" style={{ color: "#9CA3AF" }}>
                    <span className="font-mono bg-gray-100 px-1 py-0.5 rounded text-[10px] text-gray-500 mr-1">
                      #{t.id.slice(-6).toUpperCase()}
                    </span>
                    {new Date(t.date).toLocaleDateString("id-ID")} · {t.type === "RECEIVABLE" ? "Piutang" : t.type === "DEBT" ? "Hutang" : t.category}
                    {t.dueDate && ` · Jatuh Tempo: ${new Date(t.dueDate).toLocaleDateString("id-ID")}`}
                  </div>
                </div>
                <div className="text-sm font-bold" style={{ color: isPositive ? "#10B981" : "#EF4444" }}>
                  {isPositive ? "+" : "-"}{formatRupiahShort(t.amount)}
                </div>
                <div className="flex opacity-0 group-hover:opacity-100 transition-all ml-2">
                  {t.status === "PENDING" && (
                    <button onClick={() => handleMarkAsPaid(t.id)} title="Tandai Lunas" className="p-2 text-green-500 hover:bg-green-50 rounded-lg">
                      <Check size={16} />
                    </button>
                  )}
                  <button onClick={() => handleDelete(t.id)} title="Hapus Transaksi" className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Tambah Transaksi */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold">Catat Transaksi</h3>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200"><X size={18} /></button>
            </div>
            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => {setFormType("INCOME"); setFormStatus("LUNAS");}} className={`py-2 rounded-xl text-xs font-bold border transition-colors ${formType === "INCOME" ? "bg-teal-50 text-teal-600 border-teal-200" : "bg-white text-gray-500 border-gray-200"}`}>Pemasukan</button>
                <button type="button" onClick={() => {setFormType("EXPENSE"); setFormStatus("LUNAS");}} className={`py-2 rounded-xl text-xs font-bold border transition-colors ${formType === "EXPENSE" ? "bg-red-50 text-red-600 border-red-200" : "bg-white text-gray-500 border-gray-200"}`}>Pengeluaran</button>
                <button type="button" onClick={() => {setFormType("RECEIVABLE"); setFormStatus("PENDING");}} className={`py-2 rounded-xl text-xs font-bold border transition-colors ${formType === "RECEIVABLE" ? "bg-yellow-50 text-yellow-600 border-yellow-200" : "bg-white text-gray-500 border-gray-200"}`}>Piutang (Pelanggan)</button>
                <button type="button" onClick={() => {setFormType("DEBT"); setFormStatus("PENDING");}} className={`py-2 rounded-xl text-xs font-bold border transition-colors ${formType === "DEBT" ? "bg-orange-50 text-orange-600 border-orange-200" : "bg-white text-gray-500 border-gray-200"}`}>Hutang Bisnis</button>
              </div>

              <div>
                <label className="text-xs font-semibold mb-1.5 block">Status Pembayaran</label>
                <select value={formStatus} onChange={(e) => setFormStatus(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border outline-none text-sm bg-white" style={{ borderColor: "#E5E7EB" }}>
                  <option value="LUNAS">LUNAS</option>
                  <option value="PENDING">PENDING (Belum Lunas)</option>
                </select>
              </div>
              
              <div>
                <label className="text-xs font-semibold mb-1.5 block">Kategori</label>
                <input type="text" required value={formCategory} onChange={(e) => setFormCategory(e.target.value)} placeholder="Contoh: Penjualan, Gaji, dll" className="w-full px-4 py-2.5 rounded-xl border outline-none text-sm" style={{ borderColor: "#E5E7EB" }} />
              </div>

              <div>
                <label className="text-xs font-semibold mb-1.5 block">Nominal (Rp)</label>
                <input type="number" required value={formAmount} onChange={(e) => setFormAmount(e.target.value)} placeholder="0" className="w-full px-4 py-2.5 rounded-xl border outline-none text-sm" style={{ borderColor: "#E5E7EB" }} />
              </div>

              <div>
                <label className="text-xs font-semibold mb-1.5 block">Keterangan</label>
                <input type="text" required value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="Contoh: Beli bahan baku" className="w-full px-4 py-2.5 rounded-xl border outline-none text-sm" style={{ borderColor: "#E5E7EB" }} />
              </div>

              {formStatus === "PENDING" && (
                <div>
                  <label className="text-xs font-semibold mb-1.5 block text-red-500">Tanggal Jatuh Tempo</label>
                  <input type="date" value={formDueDate} onChange={(e) => setFormDueDate(e.target.value)} required className="w-full px-4 py-2.5 rounded-xl border outline-none text-sm" style={{ borderColor: "#E5E7EB" }} />
                </div>
              )}

              <button type="submit" className="w-full py-3.5 rounded-xl text-white font-bold text-sm transition-all hover:opacity-90 mt-2" style={{ background: "linear-gradient(135deg, #0EA5A0, #06B6D4)" }}>
                Simpan Transaksi
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

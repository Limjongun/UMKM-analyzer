"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import { formatRupiahShort } from "@/lib/utils";
import { Package, TrendingUp, Box, AlertCircle, Plus, Edit2, Trash2, PieChart as PieChartIcon, X, ChevronDown, Filter } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import KPICard from "@/components/dashboard/KPICard";

export default function ProdukClient() {
  const [products, setProducts] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalProducts: 0, highPerforming: 0, stagnant: 0, needsReview: 0 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showChartModal, setShowChartModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState(0);
  const [sold, setSold] = useState(0);
  const [price, setPrice] = useState(0);
  const [costPrice, setCostPrice] = useState(0);
  const [discountPrice, setDiscountPrice] = useState<number | "">("");
  const [wholesalePrice, setWholesalePrice] = useState<number | "">("");
  const [wholesaleMinQty, setWholesaleMinQty] = useState<number | "">("");
  const [hasVariants, setHasVariants] = useState(false);
  const [variants, setVariants] = useState<any[]>([]);

  // Filter State
  const [sortBy, setSortBy] = useState("terbaru");
  const [filterCategory, setFilterCategory] = useState("Semua");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, sumRes] = await Promise.all([
        fetchWithAuth("http://localhost:4000/api/products"),
        fetchWithAuth("http://localhost:4000/api/products/summary")
      ]);
      setProducts(await prodRes.json());
      setSummary(await sumRes.json());
    } catch (err) {
      console.error("Gagal mengambil data produk", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = (product?: any) => {
    if (product) {
      setEditingId(product.id);
      setName(product.name);
      setCategory(product.category || "");
      setStock(product.stock);
      setSold(product.sold);
      setPrice(product.price);
      setCostPrice(product.costPrice || 0);
      setDiscountPrice(product.discountPrice || "");
      setWholesalePrice(product.wholesalePrice || "");
      setWholesaleMinQty(product.wholesaleMinQty || "");
      
      if (product.variants && product.variants.length > 0) {
        setHasVariants(true);
        setVariants(product.variants);
      } else {
        setHasVariants(false);
        setVariants([]);
      }
    } else {
      setEditingId(null);
      setName("");
      setCategory("");
      setStock(0);
      setSold(0);
      setPrice(0);
      setCostPrice(0);
      setDiscountPrice("");
      setWholesalePrice("");
      setWholesaleMinQty("");
      setHasVariants(false);
      setVariants([]);
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { 
      name, category, stock, sold, price, costPrice, 
      discountPrice: discountPrice === "" ? null : discountPrice, 
      wholesalePrice: wholesalePrice === "" ? null : wholesalePrice, 
      wholesaleMinQty: wholesaleMinQty === "" ? null : wholesaleMinQty, 
      variants: hasVariants ? variants : [] 
    };

    try {
      if (editingId) {
        await fetchWithAuth(`http://localhost:4000/api/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });
      } else {
        await fetchWithAuth("http://localhost:4000/api/products", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      alert("Gagal menyimpan produk.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus produk ini?")) return;
    try {
      await fetchWithAuth(`http://localhost:4000/api/products/${id}`, { method: "DELETE" });
      fetchData();
    } catch (err) {
      alert("Gagal menghapus produk");
    }
  };

  const getStatusBadge = (soldCount: number, stockCount: number) => {
    const totalItems = soldCount + stockCount;
    const soldPercent = totalItems > 0 ? (soldCount / totalItems) * 100 : 0;

    if (soldPercent >= 50) {
      return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">High Performing</span>;
    } else if (soldPercent >= 20) {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">Stagnant</span>;
    } else {
      return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">Perlu Review</span>;
    }
  };

  const uniqueCategories = ["Semua", ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  const filteredProducts = products
    .filter(p => {
      const query = searchQuery.toLowerCase();
      const matchQuery = p.name.toLowerCase().includes(query) || (p.category && p.category.toLowerCase().includes(query));
      const matchCategory = filterCategory === "Semua" || p.category === filterCategory;
      return matchQuery && matchCategory;
    })
    .sort((a, b) => {
      if (sortBy === "terlaris") return b.sold - a.sold;
      if (sortBy === "termurah") return a.price - b.price;
      if (sortBy === "termahal") return b.price - a.price;
      return 0; // "terbaru" (default is from API)
    });

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5" style={{ backgroundColor: "#F3F7F8" }}>
      {/* Top Header & Search */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100">
        <div className="flex gap-2 w-1/2">
          <input 
            type="text" 
            placeholder="Cari produk..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5A0]"
          />
          <div className="relative">
            <button onClick={() => setShowFilterDropdown(!showFilterDropdown)} className="flex items-center gap-2 border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">
              <Filter size={16} /> Filter <ChevronDown size={14} />
            </button>
            {showFilterDropdown && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 shadow-xl rounded-xl p-3 z-20">
                <div className="mb-3">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Urutkan</label>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg p-2 bg-gray-50 outline-none">
                    <option value="terbaru">Terbaru</option>
                    <option value="terlaris">Paling Laris</option>
                    <option value="termurah">Harga Terendah</option>
                    <option value="termahal">Harga Tertinggi</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Kategori</label>
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg p-2 bg-gray-50 outline-none">
                    {uniqueCategories.map((c: any) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowChartModal(true)} className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 transition">
            <PieChartIcon size={16} /> Statistik
          </button>
          <button onClick={() => openModal()} className="flex items-center gap-2 bg-[#0EA5A0] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-teal-700 transition">
            <Plus size={16} /> Tambah Produk
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        <KPICard title="Total Produk" value={summary.totalProducts.toString()} icon={<Package size={18} style={{ color: "#0EA5A0" }} />} iconBg="#E0F5F4" />
        <KPICard title="High Performing" value={summary.highPerforming.toString()} icon={<TrendingUp size={18} style={{ color: "#10B981" }} />} iconBg="#D1FAE5" />
        <KPICard title="Stagnant" value={summary.stagnant.toString()} icon={<Box size={18} style={{ color: "#F59E0B" }} />} iconBg="#FEF3C7" />
        <KPICard title="Perlu Review" value={summary.needsReview.toString()} icon={<AlertCircle size={18} style={{ color: "#EF4444" }} />} iconBg="#FEE2E2" />
      </div>

      {/* Product List */}
      <div className="bg-white rounded-2xl p-5 border" style={{ borderColor: "#F0F0F0" }}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-base" style={{ color: "#111827" }}>Daftar Produk</h3>
          <span className="text-sm text-gray-500">{filteredProducts.length} produk</span>
        </div>
        
        {loading ? (
          <div className="text-center py-10 text-gray-400">Loading produk...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-10 text-gray-400">Tidak ada produk yang cocok dengan pencarian Anda.</div>
        ) : (
          <div className="space-y-4">
            {filteredProducts.map((p) => (
              <div key={p.id} className="group flex items-center justify-between p-4 border rounded-xl border-gray-100 hover:shadow-sm transition-all bg-white">
                <div className="flex items-center gap-4 w-1/3">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xl">
                    📦
                  </div>
                  <div>
                    <div className="font-bold text-sm flex items-center gap-2" style={{ color: "#111827" }}>
                      {p.name}
                      {p.discountPrice && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">Promo</span>}
                      {p.wholesalePrice && <span className="text-[10px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-bold">Grosir</span>}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                      {p.category && <span className="px-2 py-0.5 bg-gray-100 rounded-full">{p.category}</span>}
                      <span>Stok: {p.stock} pcs</span>
                      {p.variants && p.variants.length > 0 && (
                        <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded border border-purple-100">
                          {p.variants.length} Varian
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-end w-1/4">
                  <div className="font-bold text-sm text-gray-800">{p.sold.toLocaleString("id-ID")}</div>
                  <div className="text-xs text-gray-400">Terjual</div>
                </div>

                <div className="flex flex-col items-end w-1/4">
                  <div className="font-bold text-sm text-gray-800">
                    {p.discountPrice ? (
                      <div className="flex items-center gap-1">
                        <span className="line-through text-xs text-gray-400">{formatRupiahShort(p.price)}</span>
                        <span className="text-red-600">{formatRupiahShort(p.discountPrice)}</span>
                      </div>
                    ) : (
                      formatRupiahShort(p.price)
                    )}
                  </div>
                  <div className="text-xs text-gray-400">Harga Satuan</div>
                </div>

                <div className="w-1/6 flex justify-end">
                  {getStatusBadge(p.sold, p.stock)}
                </div>

                <div className="w-1/6 flex justify-end items-center gap-2">
                  <button onClick={() => openModal(p)} className="text-xs border px-3 py-1.5 rounded-lg font-medium hover:bg-gray-50">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg font-medium hover:bg-red-100 opacity-0 group-hover:opacity-100 transition-opacity">
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold mb-4">{editingId ? "Edit Produk" : "Tambah Produk Baru"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
                  <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                  <input type="text" placeholder="opsional (misal: Minuman)" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-2 mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <input type="checkbox" id="hasVariants" checked={hasVariants} onChange={(e) => setHasVariants(e.target.checked)} className="w-4 h-4 text-[#0EA5A0]" />
                <label htmlFor="hasVariants" className="text-sm font-semibold text-gray-700">Produk ini memiliki banyak varian (Ukuran, Warna, dll)</label>
              </div>

              {!hasVariants ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Harga Jual (Rp)</label>
                      <input required type="number" min="0" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Modal / HPP (Rp) <span className="text-gray-400 font-normal ml-1">opsional</span></label>
                      <div className="relative">
                        <input type="number" min="0" value={costPrice} onChange={(e) => setCostPrice(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                        {price > 0 && costPrice > 0 && (
                          <div className={`absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold px-1.5 py-0.5 rounded ${price > costPrice ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            Margin: {(((price - costPrice) / price) * 100).toFixed(0)}%
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Stok Total (pcs)</label>
                      <input required type="number" min="0" value={stock} onChange={(e) => setStock(Number(e.target.value))} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm font-bold text-gray-800">Daftar Varian</h4>
                    <button type="button" onClick={() => setVariants([...variants, { name: "", price: 0, costPrice: 0, stock: 0, sold: 0 }])} className="text-xs bg-white border border-gray-200 px-3 py-1 rounded-lg font-medium hover:bg-gray-100">+ Tambah Varian</button>
                  </div>
                  {variants.map((v, i) => (
                    <div key={i} className="flex gap-2 items-center bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                      <div className="flex-1 space-y-2">
                        <input type="text" required placeholder="Nama Varian (misal: Merah XL)" value={v.name} onChange={(e) => { const newV = [...variants]; newV[i].name = e.target.value; setVariants(newV); }} className="w-full border-b px-2 py-1 text-sm focus:outline-none" />
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <span className="text-[10px] text-gray-500 block">Hrg Jual</span>
                            <input type="number" required placeholder="0" value={v.price} onChange={(e) => { const newV = [...variants]; newV[i].price = Number(e.target.value); setVariants(newV); }} className="w-full bg-gray-50 rounded px-2 py-1 text-xs outline-none border" />
                          </div>
                          <div>
                            <span className="text-[10px] text-gray-500 block">HPP</span>
                            <input type="number" placeholder="0" value={v.costPrice} onChange={(e) => { const newV = [...variants]; newV[i].costPrice = Number(e.target.value); setVariants(newV); }} className="w-full bg-gray-50 rounded px-2 py-1 text-xs outline-none border" />
                          </div>
                          <div>
                            <span className="text-[10px] text-gray-500 block">Stok</span>
                            <input type="number" required placeholder="0" value={v.stock} onChange={(e) => { const newV = [...variants]; newV[i].stock = Number(e.target.value); setVariants(newV); }} className="w-full bg-gray-50 rounded px-2 py-1 text-xs outline-none border" />
                          </div>
                        </div>
                      </div>
                      <button type="button" onClick={() => { const newV = variants.filter((_, idx) => idx !== i); setVariants(newV); }} className="text-red-500 hover:bg-red-50 p-2 rounded-lg"><Trash2 size={16} /></button>
                    </div>
                  ))}
                  {variants.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Belum ada varian ditambahkan.</p>}
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-gray-100">
                <h4 className="text-sm font-bold text-gray-800 mb-3">Pengaturan Harga Lanjutan (Opsional)</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1">Harga Coret (Diskon)</label>
                    <input type="number" min="0" placeholder="Rp" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value === "" ? "" : Number(e.target.value))} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1">Harga Grosir (Rp)</label>
                    <input type="number" min="0" placeholder="Rp" value={wholesalePrice} onChange={(e) => setWholesalePrice(e.target.value === "" ? "" : Number(e.target.value))} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-500 mb-1">Min Beli Grosir (pcs)</label>
                    <input type="number" min="0" placeholder="Qty" value={wholesaleMinQty} onChange={(e) => setWholesaleMinQty(e.target.value === "" ? "" : Number(e.target.value))} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-gray-50">Batal</button>
                <button type="submit" className="px-4 py-2 bg-[#0EA5A0] text-white rounded-lg text-sm font-medium hover:bg-teal-700">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Chart Modal */}
      {showChartModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[500px] shadow-xl border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Statistik Status Produk</h2>
              <button onClick={() => setShowChartModal(false)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>
            
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'High Performing', value: summary.highPerforming, color: '#10B981' },
                      { name: 'Stagnant', value: summary.stagnant, color: '#F59E0B' },
                      { name: 'Perlu Review', value: summary.needsReview, color: '#EF4444' }
                    ].filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {[
                      { name: 'High Performing', value: summary.highPerforming, color: '#10B981' },
                      { name: 'Stagnant', value: summary.stagnant, color: '#F59E0B' },
                      { name: 'Perlu Review', value: summary.needsReview, color: '#EF4444' }
                    ].filter(d => d.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { formatRupiahShort } from "@/lib/utils";
import { Package, ShoppingBag, Store } from "lucide-react";

export default function KatalogPage({ params }: { params: { businessId: string } }) {
  const [data, setData] = useState<{ storeName: string, products: any[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:4000/api/products/catalog/${params.businessId}`)
      .then(res => res.json())
      .then(result => {
        setData(result);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [params.businessId]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 font-medium">Memuat katalog toko...</div>;
  }

  if (!data || !data.storeName) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500 font-medium">Toko tidak ditemukan atau belum memiliki produk.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0EA5A0] text-white rounded-xl flex items-center justify-center">
              <Store size={20} />
            </div>
            <div>
              <h1 className="font-bold text-lg text-gray-900">{data.storeName}</h1>
              <p className="text-xs text-gray-500">Katalog Resmi</p>
            </div>
          </div>
          <button className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition">
            <ShoppingBag size={16} /> Beli Sekarang
          </button>
        </div>
      </div>

      {/* Hero Banner (Optional visual flair) */}
      <div className="max-w-5xl mx-auto px-4 pt-8 pb-4">
        <div className="bg-gradient-to-r from-[#0EA5A0] to-blue-600 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10 w-2/3">
            <h2 className="text-3xl font-bold mb-2">Selamat Datang!</h2>
            <p className="text-teal-50 text-sm leading-relaxed opacity-90">Temukan berbagai produk unggulan kami dengan harga terbaik. Tersedia harga grosir untuk pembelian partai besar.</p>
          </div>
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
          <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-white/10 rounded-full blur-2xl translate-y-1/2"></div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-5xl mx-auto px-4 mt-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
            Produk Tersedia <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs">{data.products.length}</span>
          </h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {data.products.map(p => (
            <div key={p.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              {/* Product Image placeholder */}
              <div className="aspect-square bg-gray-100 flex items-center justify-center relative overflow-hidden">
                <Package size={40} className="text-gray-300 group-hover:scale-110 transition-transform duration-500" />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                  {p.discountPrice && (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
                      PROMO
                    </span>
                  )}
                  {p.wholesalePrice && (
                    <span className="bg-blue-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
                      GROSIR
                    </span>
                  )}
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4">
                <div className="text-xs text-gray-500 mb-1 flex justify-between items-center">
                  <span>{p.category || "Umum"}</span>
                  {p.variants && p.variants.length > 0 && (
                    <span className="bg-gray-100 text-gray-600 text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {p.variants.length} Varian
                    </span>
                  )}
                </div>
                
                <h4 className="font-bold text-gray-900 text-sm leading-tight mb-2 line-clamp-2 min-h-[40px] group-hover:text-[#0EA5A0] transition-colors">
                  {p.name}
                </h4>
                
                <div className="mt-3">
                  {p.discountPrice ? (
                    <div>
                      <div className="text-xs text-gray-400 line-through mb-0.5">{formatRupiahShort(p.price)}</div>
                      <div className="font-bold text-[#0EA5A0] text-lg">{formatRupiahShort(p.discountPrice)}</div>
                    </div>
                  ) : (
                    <div className="font-bold text-gray-900 text-lg">{formatRupiahShort(p.price)}</div>
                  )}
                </div>

                {p.wholesalePrice && p.wholesaleMinQty && (
                  <div className="mt-2 text-[10px] text-gray-500 bg-gray-50 p-1.5 rounded border border-gray-100">
                    Beli &ge;{p.wholesaleMinQty} hrg <span className="font-bold text-gray-700">{formatRupiahShort(p.wholesalePrice)}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

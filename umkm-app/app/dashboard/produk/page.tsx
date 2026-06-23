import Topbar from "@/components/dashboard/Topbar";
import ProdukClient from "./ProdukClient";

export default function ProdukPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar
        title="Produk"
        subtitle="Manajemen produk, SKU, dan performa penjualan"
      />
      <ProdukClient />
    </div>
  );
}
